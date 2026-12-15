import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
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
  final _codeFocus = FocusNode();
  var _codeSent = false;
  var _busy = false;
  var _messageIsError = true;
  String? _message;
  var _submittedToken = '';

  @override
  void dispose() {
    _email.dispose();
    _code.dispose();
    _codeFocus.dispose();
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
          _code.clear();
          _submittedToken = '';
          _codeSent = true;
          _messageIsError = false;
          _message = 'We sent a 6-digit code to $email.';
        });
        _codeFocus.requestFocus();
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
        _message = 'Enter all 6 digits from the email.';
      });
      return;
    }
    if (_busy) return;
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

  void _onCode(String raw) {
    final digits = raw.replaceAll(RegExp(r'\D'), '');
    final next = digits.length > 6 ? digits.substring(0, 6) : digits;
    if (next != _code.text) {
      _code.value = TextEditingValue(
        text: next,
        selection: TextSelection.collapsed(offset: next.length),
      );
    }
    setState(() {
      if (_messageIsError) _message = null;
    });
    if (next.length == 6 && next != _submittedToken && !_busy) {
      _submittedToken = next;
      _verify();
    }
  }

  Widget _codeBoxes() {
    final value = _code.text;
    return SizedBox(
      height: 56,
      child: Stack(
        children: [
          Row(
            children: List.generate(6, (index) {
              final active = index == value.length || (index == 5 && value.length == 6);
              return Expanded(
                child: Container(
                  margin: EdgeInsets.only(right: index == 5 ? 0 : 8),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: _messageIsError && _message != null
                          ? Theme.of(context).colorScheme.error
                          : active
                              ? const Color(0xFF2E8747)
                              : const Color(0xFFE4E8E2),
                      width: active ? 2 : 1,
                    ),
                  ),
                  child: Text(
                    index < value.length ? value[index] : '',
                    style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: Color(0xFF2B2118)),
                  ),
                ),
              );
            }),
          ),
          Positioned.fill(
            child: TextField(
              controller: _code,
              focusNode: _codeFocus,
              keyboardType: TextInputType.number,
              autofillHints: const [AutofillHints.oneTimeCode],
              inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(6)],
              style: const TextStyle(color: Colors.transparent, fontSize: 24),
              cursorColor: Colors.transparent,
              showCursor: false,
              decoration: const InputDecoration(
                counterText: '',
                filled: true,
                fillColor: Colors.transparent,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                contentPadding: EdgeInsets.zero,
              ),
              onChanged: _onCode,
              onSubmitted: (_) => _busy ? null : _verify(),
            ),
          ),
        ],
      ),
    );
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
      backgroundColor: const Color(0xFFFAF7F2),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            const SizedBox(height: 28),
            Image.asset('assets/logo.png', height: 72),
            const SizedBox(height: 16),
            const Text(
              'Sign in',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 32, fontWeight: FontWeight.w800, color: Color(0xFF163D23)),
            ),
            const SizedBox(height: 8),
            const Text(
              'Google, Apple, or a 6-digit code from CropPlot. Use the same email as the website so Pro can unlock.',
              textAlign: TextAlign.center,
              style: TextStyle(height: 1.4, color: Color(0xFF8B918A)),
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
            const Text('or email', textAlign: TextAlign.center, style: TextStyle(color: Color(0xFF8B918A))),
            const SizedBox(height: 12),
            if (_codeSent)
              Text.rich(
                TextSpan(
                  style: const TextStyle(color: Color(0xFF2B2118), height: 1.4),
                  children: [
                    const TextSpan(text: 'Code sent to '),
                    TextSpan(text: _email.text.trim(), style: const TextStyle(fontWeight: FontWeight.w700)),
                  ],
                ),
                textAlign: TextAlign.center,
              )
            else
              TextField(
                controller: _email,
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                decoration: _field('Email'),
              ),
            if (_codeSent) ...[
              const SizedBox(height: 16),
              _codeBoxes(),
              const SizedBox(height: 8),
              const Text(
                'Six digits. It signs you in as soon as the last one is entered.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12, color: Color(0xFF8B918A)),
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
                            _submittedToken = '';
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
