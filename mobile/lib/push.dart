import 'dart:io';

import 'package:firebase_analytics/firebase_analytics.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_in_app_messaging/firebase_in_app_messaging.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';

import 'backend.dart';

@pragma('vm:entry-point')
Future<void> firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp();
}

/// Firebase, FCM token upload, and In-App Messaging. Safe to call before login;
/// the token is written to `profiles.fcm_token` once a session exists.
Future<void> startPush() async {
  try {
    await Firebase.initializeApp();
  } catch (error, stack) {
    debugPrint('Firebase init failed: $error\n$stack');
    return;
  }

  FirebaseMessaging.onBackgroundMessage(firebaseMessagingBackgroundHandler);
  FirebaseAnalytics.instance;
  FirebaseInAppMessaging.instance.setAutomaticDataCollectionEnabled(true);

  final messaging = FirebaseMessaging.instance;
  await messaging.requestPermission(alert: true, badge: true, sound: true);
  if (Platform.isIOS) {
    await messaging.setForegroundNotificationPresentationOptions(
      alert: true,
      badge: true,
      sound: true,
    );
  }

  await _saveCurrentToken();
  messaging.onTokenRefresh.listen(_saveFcmToken);
  backend.auth.onAuthStateChange.listen((_) {
    _saveCurrentToken();
  });
}

Future<void> _saveCurrentToken() async {
  try {
    final token = await FirebaseMessaging.instance.getToken();
    await _saveFcmToken(token);
  } catch (error) {
    debugPrint('FCM token unavailable: $error');
  }
}

Future<void> _saveFcmToken(String? token) async {
  if (token == null || token.isEmpty) return;
  final id = backend.auth.currentUser?.id;
  if (id == null) return;
  await backend.from('profiles').update({'fcm_token': token}).eq('id', id);
}
