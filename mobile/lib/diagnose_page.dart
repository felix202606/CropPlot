import 'package:flutter/material.dart';

import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plants_catalog.dart';

class DiagnosePage extends StatelessWidget {
  const DiagnosePage({super.key, required this.crop, required this.garden});
  final Crop crop;
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: cropPage,
      appBar: AppBar(backgroundColor: cropPage, title: Text(crop.name)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
        children: [
          Text('Photo check for ${crop.name}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: gardenInk)),
          const SizedBox(height: 8),
          const Text(
            'Take one clear photo of the affected leaves. The live diagnosis flow is not wired in this Play billing build.',
            style: TextStyle(height: 1.4, color: cropMuted),
          ),
          const SizedBox(height: 20),
          if (crop.conditions.isNotEmpty) ...[
            const Text('Common problems', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: gardenInk)),
            const SizedBox(height: 8),
            for (final item in crop.conditions)
              ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(item.name),
                subtitle: Text(item.remedies),
                isThreeLine: true,
              ),
          ],
        ],
      ),
    );
  }
}
