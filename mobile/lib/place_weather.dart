import 'dart:convert';

import 'package:geolocator/geolocator.dart';
import 'package:http/http.dart' as http;

class LocalConditions {
  const LocalConditions({required this.place, this.weather, this.latitude, this.longitude});
  final String place;
  final String? weather;
  final double? latitude;
  final double? longitude;
}

LocalConditions? _cached;
DateTime? _cachedAt;

const _headers = {
  'User-Agent': 'CropPlot hello@cropplot.com',
  'Accept': 'application/geo+json',
};

/// City from GPS, plus the US National Weather Service forecast when the point is in the US.
Future<LocalConditions> localConditions() async {
  final cached = _cached;
  final at = _cachedAt;
  if (cached != null && at != null && DateTime.now().difference(at) < const Duration(minutes: 30)) {
    return cached;
  }
  try {
    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied || permission == LocationPermission.deniedForever) {
      return const LocalConditions(place: 'LOCATION OFF');
    }
    final position = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(accuracy: LocationAccuracy.low, timeLimit: Duration(seconds: 12)),
    );
    final place = await _englishPlace(position.latitude, position.longitude);
    final weather = await _usForecast(position.latitude, position.longitude);
    final result = LocalConditions(
      place: place,
      weather: weather,
      latitude: position.latitude,
      longitude: position.longitude,
    );
    _cached = result;
    _cachedAt = DateTime.now();
    return result;
  } catch (_) {
    return const LocalConditions(place: 'LOCATION UNAVAILABLE');
  }
}

Future<String> _englishPlace(double lat, double lng) async {
  final uri = Uri.https('nominatim.openstreetmap.org', '/reverse', {
    'lat': lat.toString(),
    'lon': lng.toString(),
    'format': 'json',
    'accept-language': 'en',
  });
  final response = await http.get(uri, headers: {'User-Agent': 'CropPlot/1.0 (hello@cropplot.com)'}).timeout(const Duration(seconds: 12));
  if (response.statusCode != 200) return 'HERE';
  final body = jsonDecode(response.body);
  if (body is! Map) return 'HERE';
  final address = body['address'];
  if (address is! Map) return 'HERE';
  for (final key in ['city', 'town', 'village', 'hamlet', 'suburb', 'state']) {
    final value = address[key];
    if (value is String && value.trim().isNotEmpty) return value.trim().toUpperCase();
  }
  return 'HERE';
}

Future<String?> _usForecast(double lat, double lng) async {
  final points = await http
      .get(
        Uri.parse('https://api.weather.gov/points/${lat.toStringAsFixed(4)},${lng.toStringAsFixed(4)}'),
        headers: _headers,
      )
      .timeout(const Duration(seconds: 12));
  if (points.statusCode != 200) return null;
  final pointBody = jsonDecode(points.body);
  if (pointBody is! Map) return null;
  final forecastUrl = (pointBody['properties'] as Map?)?['forecast'];
  if (forecastUrl is! String) return null;
  final forecast = await http.get(Uri.parse(forecastUrl), headers: _headers).timeout(const Duration(seconds: 12));
  if (forecast.statusCode != 200) return null;
  final forecastBody = jsonDecode(forecast.body);
  if (forecastBody is! Map) return null;
  final periods = (forecastBody['properties'] as Map?)?['periods'];
  if (periods is! List || periods.isEmpty || periods.first is! Map) return null;
  final period = periods.first as Map;
  final temp = period['temperature'];
  final unit = period['temperatureUnit'];
  final summary = period['shortForecast'];
  if (temp is! num) return null;
  final mark = unit == 'C' ? '°C' : '°F';
  final words = summary is String ? summary : '';
  return words.isEmpty ? '$temp$mark' : '$temp$mark  $words';
}
