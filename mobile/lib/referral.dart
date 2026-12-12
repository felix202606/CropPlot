import 'dart:async';

import 'package:app_links/app_links.dart';
import 'package:purchases_flutter/purchases_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'backend.dart';

const _storedReferralKey = 'cp_ref';

StreamSubscription<Uri>? _links;

/// Keeps the first affiliate code that opened the app. Web checkout is the
/// only place that applies the 9折 coupon. The app stores the code so a
/// full-price App Store or Play purchase is still attributed.
Future<void> startReferralLinks() async {
  final links = AppLinks();
  final initial = await links.getInitialLink();
  if (initial != null) await captureReferralUri(initial);
  _links ??= links.uriLinkStream.listen((uri) {
    captureReferralUri(uri);
  });
  await attachStoredReferral();
}

Future<void> captureReferralUri(Uri uri) async {
  if (uri.scheme == 'cropplot' && uri.host == 'login-callback') return;
  final code = referralCodeFromUri(uri);
  if (code == null) return;
  final prefs = await SharedPreferences.getInstance();
  final existing = prefs.getString(_storedReferralKey);
  if (existing == null || existing.isEmpty) {
    await prefs.setString(_storedReferralKey, code);
  }
  await attachStoredReferral();
}

Future<void> attachStoredReferral() async {
  final prefs = await SharedPreferences.getInstance();
  final code = prefs.getString(_storedReferralKey);
  if (code == null || code.isEmpty) return;
  try {
    await Purchases.setAttributes({'referred_by_code': code, 'cp_ref': code});
  } catch (_) {}
  if (backend.auth.currentUser == null) return;
  try {
    await backend.rpc('claim_referral', params: {'referral_code': code});
  } catch (_) {}
}

/// https://cropplot.com/r/code, cropplot://r/code, and the older ?ref= links.
String? referralCodeFromUri(Uri uri) {
  final fromQuery = _clean(uri.queryParameters['ref']);
  if (fromQuery != null) return fromQuery;
  final host = uri.host.toLowerCase();
  final segments = uri.pathSegments.where((part) => part.isNotEmpty).toList();
  if (uri.scheme == 'cropplot' && host == 'r') {
    final segment = segments.isEmpty ? uri.path.replaceFirst('/', '') : segments.first;
    return _clean(segment);
  }
  if ((host == 'cropplot.com' || host == 'www.cropplot.com') && segments.length >= 2 && segments.first == 'r') {
    return _clean(segments[1]);
  }
  return null;
}

String? _clean(String? raw) {
  final clean = (raw ?? '').toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '');
  if (clean.length < 3) return null;
  return clean.length > 16 ? clean.substring(0, 16) : clean;
}
