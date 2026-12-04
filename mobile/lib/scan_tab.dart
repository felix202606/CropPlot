import 'package:flutter/material.dart';

import 'diagnose_page.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';

class ScanTab extends StatelessWidget {
  const ScanTab({super.key, required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            const Spacer(),
            SizedBox(
              width: 220,
              height: 220,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  ClipOval(
                    child: Image.asset('assets/crops/lettuce.jpg', width: 220, height: 220, fit: BoxFit.cover),
                  ),
                  Container(
                    width: 220,
                    height: 220,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 6),
                    ),
                  ),
                  const Icon(Icons.center_focus_weak, size: 92, color: Colors.white),
                ],
              ),
            ),
            const SizedBox(height: 24),
            const Text('Diagnose a sick plant', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: gardenInk)),
            const SizedBox(height: 8),
            const Text(
              'Choose the plant, then take one photo. The check runs once and comes back as a result page.',
              textAlign: TextAlign.center,
              style: TextStyle(height: 1.4, color: cropMuted),
            ),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                style: FilledButton.styleFrom(
                  backgroundColor: cropGreenButton,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
                ),
                onPressed: () => _start(context),
                child: const Text('Take a photo'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _start(BuildContext context) async {
    final crop = await pickCrop(context);
    if (crop == null || !context.mounted) return;
    await Navigator.push(context, MaterialPageRoute(builder: (_) => DiagnosePage(crop: crop, garden: garden)));
  }
}
