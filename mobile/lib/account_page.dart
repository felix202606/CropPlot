import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:geolocator/geolocator.dart';
import 'package:url_launcher/url_launcher.dart';

import 'backend.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'purchases.dart';

const _languages = <(String, String, bool)>[
  ('en', 'English', true),
  ('fr', 'Français', false),
  ('de', 'Deutsch', false),
  ('zh-Hant', '中文', false),
];

String languageName(String code) {
  for (final item in _languages) {
    if (item.$1 == code) return item.$2;
  }
  return 'English';
}

class AccountPage extends StatelessWidget {
  const AccountPage({super.key, required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(listenable: garden, builder: (context, _) => _settings(context));
  }

  Widget _settings(BuildContext context) {
    final pro = garden.pro == true;
    final status = garden.pro == null ? 'Checking' : (pro ? 'Pro' : 'Free');
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        centerTitle: true,
        title: const Text('Settings', style: TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
      ),
      body: ListView(
        children: [
          const _Section('Manage Membership'),
          _SettingsRow(
            icon: Icons.verified_outlined,
            title: 'My Premium Service',
            subtitle: 'Membership Status: $status',
          ),
          _SettingsRow(
            icon: Icons.refresh,
            title: 'Restore Membership',
            onTap: () async {
              try {
                await restoreCropPlotPurchases();
              } catch (_) {}
              await garden.refresh();
              if (!context.mounted) return;
              final now = garden.pro == true ? 'Pro' : 'Free';
              ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Membership status: $now')));
            },
          ),
          const _Section('General'),
          _SettingsRow(
            icon: Icons.language,
            title: 'Language',
            subtitle: languageName(garden.language),
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => _LanguagePage(garden: garden))),
          ),
          _SettingsRow(
            icon: Icons.alarm,
            title: 'Smart Reminders',
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const _TextPage(
              title: 'Smart Reminders',
              body: 'Reminders follow the watering interval saved on each plant. A plant is due on the day you add it, then again every few days. Open My Yard, choose Reminder, and tap a row after you water it.',
            ))),
          ),
          _SettingsRow(
            icon: Icons.chat_bubble_outline,
            title: 'Suggestion',
            onTap: () => _mail(context, 'Suggestion', 'hello@cropplot.com'),
          ),
          _SettingsRow(
            icon: Icons.help_outline,
            title: 'Help',
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const _TextPage(
              title: 'Help',
              body: 'Home shows this month’s sowing list and today’s watering.\n\nMy Yard keeps beds under Planning, plants that are in the ground under Growing, and today’s water under Reminder.\n\nScan and Diagnose send one photo of a named plant and show the result on the next screen.\n\nExplore lists all 30 crops, with photos, season, spacing, and neighbours.',
            ))),
          ),
          _SettingsRow(
            icon: Icons.place_outlined,
            title: 'Hardiness zone',
            subtitle: garden.zone == null ? 'Not set' : 'Zone ${garden.zone}',
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => _ZonePage(garden: garden))),
          ),
          const _Section('Legal'),
          _SettingsRow(
            icon: Icons.privacy_tip_outlined,
            title: 'Privacy Policy',
            onTap: () => _open(context, Uri.parse('https://cropplot.com/privacy')),
          ),
          _SettingsRow(
            icon: Icons.description_outlined,
            title: 'Terms of Use',
            onTap: () => _open(context, Uri.parse('https://cropplot.com/terms')),
          ),
          const _Section('About the App'),
          _SettingsRow(
            icon: Icons.thumb_up_outlined,
            title: 'Encourage Us',
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const _TextPage(
              title: 'Encourage Us',
              body: 'Thanks for growing with CropPlot. The App Store listing is not live yet, so there is no review page to open.',
            ))),
          ),
          _SettingsRow(
            icon: Icons.reply_outlined,
            title: 'Tell Friends',
            onTap: () async {
              final link = garden.invite == null ? 'https://cropplot.com' : 'https://cropplot.com/?ref=${garden.invite}';
              await Clipboard.setData(ClipboardData(text: link));
              if (!context.mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Invite link copied')));
            },
          ),
          _SettingsRow(
            icon: Icons.info_outline,
            title: 'App Info',
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const _TextPage(
              title: 'App Info',
              body: 'CropPlot 1.0.0\nA home garden planner for beds, sowing windows, and one-photo plant checks.',
            ))),
          ),
          const Divider(height: 1),
          _SettingsRow(
            icon: Icons.logout,
            title: 'Sign out',
            onTap: () => backend.auth.signOut(),
          ),
          const SizedBox(height: 24),
        ],
      ),
    );
  }

  Future<void> _open(BuildContext context, Uri url) async {
    final opened = await launchUrl(url, mode: LaunchMode.externalApplication);
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Could not open $url')));
    }
  }

  Future<void> _mail(BuildContext context, String subject, String address) async {
    final uri = Uri(scheme: 'mailto', path: address, queryParameters: {'subject': subject});
    final opened = await launchUrl(uri);
    if (!opened && context.mounted) {
      await Clipboard.setData(ClipboardData(text: address));
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Email copied: $address')));
    }
  }
}

class _LanguagePage extends StatelessWidget {
  const _LanguagePage({required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: garden,
      builder: (context, _) => Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        centerTitle: true,
        title: const Text('Language', style: TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
      ),
      body: ListView(
        children: [
          for (final item in _languages)
            ListTile(
              title: Text(item.$2),
              subtitle: item.$3 ? null : const Text('Added later. The app stays in English.'),
              trailing: garden.language == item.$1 ? const Icon(Icons.check, color: cropGreen) : null,
              onTap: () async {
                await garden.saveLanguage(item.$1);
                if (!context.mounted) return;
                final message = item.$3 ? 'English' : '${item.$2} is saved. The app stays in English until that translation is added.';
                ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
              },
            ),
        ],
      ),
    ),
    );
  }
}

class _TextPage extends StatelessWidget {
  const _TextPage({required this.title, required this.body});
  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        centerTitle: true,
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Text(body, style: const TextStyle(height: 1.45, color: gardenInk, fontSize: 16)),
      ),
    );
  }
}

class _ZonePage extends StatelessWidget {
  const _ZonePage({required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: cropPage,
      appBar: AppBar(
        backgroundColor: cropPage,
        surfaceTintColor: cropPage,
        centerTitle: true,
        title: const Text('Hardiness zone', style: TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [_HardinessCard(garden: garden)],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section(this.label);
  final String label;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 18, 16, 6),
      child: Text(label, style: const TextStyle(color: Color(0xFF8E8E93), fontSize: 13)),
    );
  }
}

class _SettingsRow extends StatelessWidget {
  const _SettingsRow({required this.icon, required this.title, this.subtitle, this.onTap});
  final IconData icon;
  final String title;
  final String? subtitle;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        ListTile(
          leading: Icon(icon, color: const Color(0xFF8E8E93)),
          title: Text(title, style: const TextStyle(color: gardenInk, fontSize: 16)),
          subtitle: subtitle == null ? null : Text(subtitle!, style: const TextStyle(color: Color(0xFF8E8E93))),
          onTap: onTap,
        ),
        const Divider(height: 1, indent: 56),
      ],
    );
  }
}

class _HardinessCard extends StatefulWidget {
  const _HardinessCard({required this.garden});
  final GardenModel garden;

  @override
  State<_HardinessCard> createState() => _HardinessCardState();
}

class _HardinessCardState extends State<_HardinessCard> {
  String? _zone;
  String? _note;
  var _busy = false;

  @override
  void initState() {
    super.initState();
    _zone = widget.garden.zone;
    savedHardinessZone().then((zone) async {
      if (!mounted || zone == null) return;
      await widget.garden.saveZone(zone);
      if (mounted) setState(() => _zone = zone);
    }).catchError((_) {});
  }

  Future<void> _locate() async {
    setState(() {
      _busy = true;
      _note = null;
    });
    try {
      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }
      if (permission == LocationPermission.denied || permission == LocationPermission.deniedForever) {
        setState(() => _note = 'Location permission is off.');
        return;
      }
      final position = await Geolocator.getCurrentPosition(locationSettings: const LocationSettings(accuracy: LocationAccuracy.low));
      final zone = await hardinessZone(position.latitude, position.longitude);
      if (zone == null) {
        setState(() => _note = 'No zone here. This map covers the contiguous United States.');
        return;
      }
      setState(() => _zone = zone);
      await widget.garden.saveZone(zone);
      try {
        await saveHardinessZone(latitude: position.latitude, zone: zone);
      } catch (_) {}
    } catch (_) {
      setState(() => _note = 'Could not look up a zone from this location.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Hardiness zone', style: TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
          const SizedBox(height: 4),
          Text(
            (_zone ?? widget.garden.zone) == null ? 'Not set' : 'Zone ${_zone ?? widget.garden.zone}',
            style: const TextStyle(fontWeight: FontWeight.w700, color: gardenInk, fontSize: 18),
          ),
          if (_note != null) ...[
            const SizedBox(height: 8),
            Text(_note!, style: const TextStyle(color: gardenInk, height: 1.3)),
          ],
          const SizedBox(height: 12),
          FilledButton(
            onPressed: _busy ? null : _locate,
            child: Text(_busy ? 'Looking up…' : 'Use my location'),
          ),
        ],
      ),
    );
  }
}
