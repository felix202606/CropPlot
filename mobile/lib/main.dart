import 'dart:async';

import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'app_shell.dart';
import 'auth_page.dart';
import 'backend.dart';
import 'db/knowledge_store.dart';
import 'purchases.dart';
import 'push.dart';
import 'referral.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await startBackend();
  await startPurchases();
  await startReferralLinks();
  await KnowledgeStore.open();
  await startPush();
  runApp(const CropPlotApp());
}

class CropPlotApp extends StatelessWidget {
  const CropPlotApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'CropPlot',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF2F9E44)),
        scaffoldBackgroundColor: const Color(0xFFF6F7F4),
        useMaterial3: true,
      ),
      home: const AuthGate(),
    );
  }
}

class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  late final StreamSubscription<AuthState> _auth;

  @override
  void initState() {
    super.initState();
    _auth = backend.auth.onAuthStateChange.listen((_) {
      if (backend.auth.currentSession != null) {
        syncProfileName();
        attachStoredReferral();
        unawaited(enablePush());
      }
      if (mounted) setState(() {});
    });
    if (backend.auth.currentSession != null) {
      syncProfileName();
      attachStoredReferral();
      unawaited(enablePush());
    }
  }

  @override
  void dispose() {
    _auth.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (backend.auth.currentSession == null) return const AuthPage();
    return const AppShell();
  }
}
