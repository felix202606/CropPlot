import 'package:flutter/material.dart';

import 'diagnose_page.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';

class DiagnoseTab extends StatelessWidget {
  const DiagnoseTab({super.key, required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 28, 20, 28),
        children: [
          Center(
            child: Container(
              width: 92,
              height: 92,
              alignment: Alignment.center,
              decoration: const BoxDecoration(color: Color(0xFFE7F6EA), shape: BoxShape.circle),
              child: const Icon(Icons.document_scanner_outlined, color: cropGreen, size: 40),
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Diagnose sick vegetables',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: gardenInk),
          ),
          const SizedBox(height: 8),
          const Text(
            'Help your vegetables get their health back',
            textAlign: TextAlign.center,
            style: TextStyle(color: cropMuted, height: 1.4),
          ),
          const SizedBox(height: 18),
          FilledButton.icon(
            style: FilledButton.styleFrom(
              backgroundColor: cropGreenButton,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
            ),
            onPressed: () async {
              final crop = await pickCrop(context);
              if (crop == null || !context.mounted) return;
              await Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => DiagnosePage(crop: crop, garden: garden)),
              );
            },
            icon: const Icon(Icons.qr_code_scanner),
            label: const Text('Auto Diagnose'),
          ),
        ],
      ),
    );
  }
}
