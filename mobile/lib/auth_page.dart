import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'backend.dart';

class AuthPage extends StatefulWidget {
  const AuthPage({super.key});

  @override
  State<AuthPage> createState() => _AuthPageState();
}

class _AuthPageState extends State<AuthPage> {
  final _email = TextEditingController();
  final _code = TextEditingController();
  var _codeSent = false;
  var _busy = false;
  var _messageIsError = true;
  String? _message;

  @override
  void dispose() {
    _email.dispose();
    _code.dispose();
    super.dispose();
  }

  Future<void> _sendCode() async {
    final email = _email.text.trim();
    if (!email.contains('@')) {
      setState(() {
        _messageIsError = true;
        _message = 'Enter the email address you want to use.';
      });
      return;
    }
    setState(() {
      _busy = true;
      _message = null;
    });
    try {
      await backend.auth.signInWithOtp(email: email, shouldCreateUser: true);
      if (mounted) {
        setState(() {
          _codeSent = true;
          _messageIsError = false;
          _message = 'We sent a 6-digit code to that email.';
        });
      }
    } on AuthException catch (error) {
      if (mounted) {
        setState(() {
          _messageIsError = true;
          _message = error.message;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _messageIsError = true;
          _message = 'Could not reach CropPlot. Try again.';
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _verify() async {
    final email = _email.text.trim();
    final token = _code.text.trim();
    if (token.length != 6) {
      setState(() {
        _messageIsError = true;
        _message = 'Enter the 6-digit code from the email.';
      });
      return;
    }
    setState(() {
      _busy = true;
      _message = null;
    });
    try {
      await backend.auth.verifyOTP(email: email, token: token, type: OtpType.email);
    } on AuthException catch (error) {
      if (mounted) {
        setState(() {
          _messageIsError = true;
          _message = error.message;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _messageIsError = true;
          _message = 'Could not reach CropPlot. Try again.';
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  InputDecoration _field(String label) {
    return InputDecoration(
      labelText: label,
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: const BorderSide(color: Color(0xFFE4E8E2))),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: const BorderSide(color: Color(0xFFE4E8E2))),
    );
  }

  Future<void> _oauth(OAuthProvider provider) async {
    setState(() {
      _busy = true;
      _message = null;
    });
    try {
      final opened = await signInWith(provider);
      if (!opened && mounted) {
        setState(() {
          _messageIsError = true;
          _message = 'Could not open the sign-in page.';
        });
      }
    } on AuthException catch (error) {
      if (mounted) {
        setState(() {
          _messageIsError = true;
          _message = error.message;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _messageIsError = true;
          _message = 'Could not reach CropPlot. Try again.';
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            const SizedBox(height: 36),
            Image.asset('assets/logo.png', height: 72),
            const SizedBox(height: 16),
            const Text(
              'Welcome back',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: Color(0xFF1F2A22)),
            ),
            const SizedBox(height: 8),
            const Text(
              'Use the same email as cropplot.com so Pro can unlock.',
              textAlign: TextAlign.center,
              style: TextStyle(height: 1.35, color: Color(0xFF8B918A)),
            ),
            const SizedBox(height: 28),
            OutlinedButton(
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(48),
                shape: const StadiumBorder(),
              ),
              onPressed: _busy ? null : () => _oauth(OAuthProvider.google),
              child: const Text('Continue with Google'),
            ),
            const SizedBox(height: 8),
            FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF2B2118),
                minimumSize: const Size.fromHeight(48),
                shape: const StadiumBorder(),
              ),
              onPressed: _busy ? null : () => _oauth(OAuthProvider.apple),
              child: const Text('Continue with Apple'),
            ),
            const SizedBox(height: 20),
            const Text('or use email', textAlign: TextAlign.center, style: TextStyle(color: Color(0xFF8B918A))),
            const SizedBox(height: 12),
            TextField(
              controller: _email,
              readOnly: _codeSent,
              keyboardType: TextInputType.emailAddress,
              autofillHints: const [AutofillHints.email],
              decoration: _field('Email'),
            ),
            if (_codeSent) ...[
              const SizedBox(height: 12),
              TextField(
                controller: _code,
                keyboardType: TextInputType.number,
                autofillHints: const [AutofillHints.oneTimeCode],
                decoration: _field('6-digit code'),
                onSubmitted: (_) => _busy ? null : _verify(),
              ),
            ],
            if (_message != null) ...[
              const SizedBox(height: 12),
              Text(
                _message!,
                style: TextStyle(
                  color: _messageIsError ? Theme.of(context).colorScheme.error : null,
                ),
              ),
            ],
            const SizedBox(height: 20),
            FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF2F9E44),
                minimumSize: const Size.fromHeight(48),
                shape: const StadiumBorder(),
              ),
              onPressed: _busy ? null : (_codeSent ? _verify : _sendCode),
              child: Text(_busy ? 'Please wait…' : (_codeSent ? 'Sign in' : 'Email me a code')),
            ),
            if (_codeSent)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  TextButton(
                    onPressed: _busy
                        ? null
                        : () => setState(() {
                            _codeSent = false;
                            _code.clear();
                            _message = null;
                          }),
                    child: const Text('Use a different email'),
                  ),
                  TextButton(onPressed: _busy ? null : _sendCode, child: const Text('Resend code')),
                ],
              ),
          ],
        ),
      ),
    );
  }
}
