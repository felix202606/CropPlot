import 'plants_catalog.dart';

/// Typical last spring frost for a USDA zone number. A zone average, not a forecast.
const lastFrostLabel = <int, String>{
  1: 'June 1',
  2: 'May 30',
  3: 'May 15',
  4: 'May 15',
  5: 'April 30',
  6: 'April 15',
  7: 'April 1',
  8: 'March 15',
  9: 'February 15',
  10: 'January 31',
};

int? zoneNumber(String? zone) {
  if (zone == null) return null;
  final match = RegExp(r'\d+').firstMatch(zone);
  if (match == null) return null;
  return int.tryParse(match.group(0)!);
}

/// Sowing window from the crop's season and a saved USDA zone. No weather request.
String sowAdvice(Crop crop, String? zone) {
  final number = zoneNumber(zone);
  if (number == null) {
    return '${crop.season} Germination: ${crop.germination}. Save a US hardiness zone to get a sowing window.';
  }
  if (number >= 11) {
    return '${crop.season} Zone $zone rarely freezes, so follow the season rather than a frost date. Germination: ${crop.germination}.';
  }
  final date = lastFrostLabel[number.clamp(1, 10)] ?? 'the typical last frost';
  final when = switch (crop.timing) {
    'warm' => 'Start seed indoors about 6 weeks before $date, and plant outside after that typical last frost.',
    'cool' => 'Sow outdoors about 2–4 weeks before $date.',
    'either' => 'Sow in the cool part of the year, or just after $date if summer stays mild.',
    'clove' => 'Plant cloves in autumn. $date is the spring frost, not the planting date.',
    'crown' => 'Plant crowns in the cool part of the year, well clear of $date.',
    'tuber' => 'Plant seed pieces around $date, once the soil can be worked.',
    'perennial' => 'Set the plant out in the cool season. $date is only the spring frost for annual sowings.',
    _ => crop.season,
  };
  return '$when Typical last frost for zone $number is around $date. This is a zone average, not this week\'s forecast. Germination: ${crop.germination}.';
}

/// Month whose season matches [month] at [latitude]. South of the equator, shift by six months.
int seasonMonth(int month, double? latitude) {
  if (latitude != null && latitude < 0) return ((month + 5) % 12) + 1;
  return month;
}

bool warmSeason(int month, double? latitude) {
  final shifted = seasonMonth(month, latitude);
  return shifted >= 5 && shifted <= 9;
}

/// Three low-effort crops for the local season.
List<String> easyCropSlugs(int month, double? latitude) {
  return warmSeason(month, latitude) ? const ['tomato', 'basil', 'bean'] : const ['radish', 'lettuce', 'spinach'];
}

bool cropInSeason(Crop crop, int month, double? latitude) {
  final warm = warmSeason(month, latitude);
  return switch (crop.timing) {
    'warm' || 'tuber' => warm,
    'cool' || 'clove' || 'crown' => !warm,
    _ => true,
  };
}

List<Neighbour> bedConflicts(Crop incoming, Iterable<String> plantedNames) {
  final names = plantedNames.map((name) => name.toLowerCase()).toSet();
  return incoming.avoid.where((item) => names.contains(item.name.toLowerCase())).toList();
}
