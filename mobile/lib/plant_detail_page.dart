import 'package:flutter/material.dart';

import 'diagnose_page.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plants_catalog.dart';
import 'sow.dart';

class PlantDetailPage extends StatelessWidget {
  const PlantDetailPage({super.key, required this.crop, required this.garden});
  final Crop crop;
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(crop.name)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(20),
            child: Image.asset('assets/crops/${crop.slug}.jpg', height: 180, width: double.infinity, fit: BoxFit.cover),
          ),
          const SizedBox(height: 8),
          if (crop.warning != null) ...[
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(color: const Color(0xFFF6C445), borderRadius: BorderRadius.circular(16)),
              child: Text(crop.warning!, style: const TextStyle(height: 1.4, fontWeight: FontWeight.w600, color: gardenInk)),
            ),
            const SizedBox(height: 12),
          ],
          Text(crop.intro, style: const TextStyle(height: 1.4, color: gardenInk)),
          const SizedBox(height: 16),
          _Facts(crop: crop, zone: garden.zone),
          const SizedBox(height: 20),
          const SectionTitle('When to sow'),
          const SizedBox(height: 8),
          Text(sowAdvice(crop, garden.zone), style: const TextStyle(height: 1.4, color: gardenInk)),
          const SizedBox(height: 20),
          const SectionTitle('Common problems'),
          const SizedBox(height: 8),
          ...crop.conditions.map(
            (item) => ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(item.name),
              subtitle: Text(item.remedies),
              isThreeLine: true,
            ),
          ),
          const SizedBox(height: 20),
          const SectionTitle('Good neighbours'),
          const SizedBox(height: 8),
          ...crop.good.map((item) => _NeighbourTile(name: item.name, reason: item.reason)),
          const SizedBox(height: 16),
          const SectionTitle('Keep apart'),
          const SizedBox(height: 8),
          ...crop.avoid.map((item) => _NeighbourTile(name: item.name, reason: item.reason)),
          const SizedBox(height: 24),
          FilledButton(onPressed: () => _addToBed(context), child: const Text('Add to a bed')),
          const SizedBox(height: 8),
          OutlinedButton(
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => DiagnosePage(crop: crop, garden: garden))),
            child: const Text('Check a photo'),
          ),
        ],
      ),
    );
  }

  Future<void> _addToBed(BuildContext context) async {
    var beds = garden.beds;
    if (beds.isEmpty) {
      final name = await askForName(context, title: 'New bed', hint: 'Back garden');
      if (name == null || name.isEmpty || !context.mounted) return;
      await garden.addBed(name);
      beds = garden.beds;
    }
    if (!context.mounted) return;
    final bedId = await showModalBottomSheet<int>(
      context: context,
      builder: (context) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const ListTile(title: Text('Choose a bed')),
            for (final bed in beds) ListTile(title: Text(bed.name), onTap: () => Navigator.pop(context, bed.id)),
          ],
        ),
      ),
    );
    if (bedId == null || !context.mounted) return;
    final planted = garden.plantsOf(bedId).map((item) => item.plantName);
    if (!await confirmBedConflicts(context, crop, planted) || !context.mounted) return;
    await garden.addPlant(bedId: bedId, crop: crop);
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('${crop.name} added')));
    }
  }
}

class _Facts extends StatelessWidget {
  const _Facts({required this.crop, required this.zone});
  final Crop crop;
  final String? zone;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
      child: Column(
        children: [
          _row('Sun', crop.sun),
          _row('Water', crop.water),
          _row('Spacing', crop.spacing),
          _row('Harvest', crop.harvest),
          _row('Season', crop.season),
          _row('Germination', crop.germination),
          if (zone != null) _row('Zone', zone!),
        ],
      ),
    );
  }

  Widget _row(String label, String value) {
    return ListTile(title: Text(label), subtitle: Text(value));
  }
}

class _NeighbourTile extends StatelessWidget {
  const _NeighbourTile({required this.name, required this.reason});
  final String name;
  final String reason;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: CropThumb(cropByName(name)?.slug),
      title: Text(name),
      subtitle: Text(reason),
    );
  }
}
