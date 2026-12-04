import 'package:flutter/material.dart';

import 'bed_layout.dart';
import 'bed_sandbox.dart';
import 'db/garden_db.dart';
import 'db/knowledge_store.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plant_detail_page.dart';
import 'plants_catalog.dart';

class BedPage extends StatelessWidget {
  const BedPage({super.key, required this.garden, required this.bed});
  final GardenModel garden;
  final Bed bed;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: garden,
      builder: (context, _) {
        final live = garden.beds.where((item) => item.id == bed.id).firstOrNull;
        if (live == null) return const Scaffold(backgroundColor: cropPage);
        final plants = garden.plantsOf(live.id);
        final slots = layoutBed(plants);
        return Scaffold(
          backgroundColor: cropPage,
          appBar: AppBar(
            backgroundColor: cropPage,
            title: Text(live.name),
            actions: [
              IconButton(
                tooltip: 'Bed',
                onPressed: () async {
                  final deleted = await bedActions(context, garden, live);
                  if (deleted && context.mounted) Navigator.pop(context);
                },
                icon: const Icon(Icons.more_horiz),
              ),
              TextButton.icon(
                onPressed: () => plantInBed(context, garden, live),
                icon: const Icon(Icons.add, size: 18),
                label: const Text('Plant'),
              ),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
            children: [
              BedSandbox(
                slots: slots,
                pairs: bedPairs(slots),
                onEmpty: (cell) => plantInBed(context, garden, live, cellIndex: cell),
                onCrop: (crop) => Navigator.push(context, MaterialPageRoute(builder: (_) => PlantDetailPage(crop: crop, garden: garden))),
                onRemovePlant: (planting) => removePlant(context, garden, planting),
              ),
              const SizedBox(height: 16),
              const Text('Green links are companions. Red links are a poor match. Hold a plant to remove it.', style: TextStyle(color: cropMuted, height: 1.4)),
              const SizedBox(height: 16),
              for (final slot in slots)
                if (slot.crop != null && slot.planting != null)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: CropThumb(slot.crop!.slug),
                    title: Text(slot.crop!.name),
                    subtitle: Text(_careLine(slot.planting!)),
                    trailing: IconButton(
                      tooltip: 'Remove',
                      onPressed: () => removePlant(context, garden, slot.planting!),
                      icon: const Icon(Icons.delete_outline, color: Color(0xFFE03131)),
                    ),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => PlantDetailPage(crop: slot.crop!, garden: garden))),
                  ),
            ],
          ),
        );
      },
    );
  }
}

String _careLine(Planting planting) {
  final due = wateringDue(planting.plantedOn, planting.waterEveryDays, DateTime.now(), lastWatered: planting.lastWatered);
  return due ? 'Water today · every ${planting.waterEveryDays} days' : 'Every ${planting.waterEveryDays} days';
}

Future<void> plantInBed(BuildContext context, GardenModel garden, Bed bed, {int? cellIndex}) async {
  final plants = garden.plantsOf(bed.id);
  final cell = cellIndex ?? firstEmptyCell(layoutBed(plants));
  if (cell == null) {
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('This bed is full.')));
    return;
  }
  final planted = <Crop>[
    for (final planting in plants) ?KnowledgeStore.byName(planting.plantName),
  ];
  final crop = await pickCrop(context, companionSlugs: companionSlugsFor(planted));
  if (crop == null || !context.mounted) return;
  if (!await confirmBedConflicts(context, crop, plants.map((item) => item.plantName))) return;
  if (!context.mounted) return;
  await garden.addPlant(bedId: bed.id, crop: crop, cellIndex: cell);
}

/// Returns true when the bed was deleted.
Future<bool> bedActions(BuildContext context, GardenModel garden, Bed bed) async {
  final action = await showModalBottomSheet<String>(
    context: context,
    backgroundColor: Colors.white,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
    builder: (context) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const SizedBox(height: 8),
          ListTile(
            leading: const Icon(Icons.edit_outlined, color: gardenInk),
            title: const Text('Rename bed'),
            onTap: () => Navigator.pop(context, 'rename'),
          ),
          ListTile(
            leading: const Icon(Icons.delete_outline, color: Color(0xFFE03131)),
            title: const Text('Delete bed', style: TextStyle(color: Color(0xFFE03131))),
            onTap: () => Navigator.pop(context, 'delete'),
          ),
        ],
      ),
    ),
  );
  if (!context.mounted || action == null) return false;
  if (action == 'rename') {
    final name = await askForName(context, title: 'Rename bed', hint: 'Herb patch', initial: bed.name);
    if (name == null || name.isEmpty || !context.mounted) return false;
    await garden.renameBed(bed.id, name);
    return false;
  }
  final count = garden.plantsIn(bed.id);
  final message = count == 0 ? 'This removes the empty bed.' : 'This removes the bed and ${count == 1 ? 'the plant in it' : 'the $count plants in it'}.';
  if (!await confirmRemove(context, title: 'Delete ${bed.name}?', message: message)) return false;
  if (!context.mounted) return false;
  await garden.deleteBed(bed.id);
  return true;
}

Future<void> removePlant(BuildContext context, GardenModel garden, Planting planting) async {
  if (!await confirmRemove(context, title: 'Remove ${planting.plantName}?', message: 'It comes out of this bed.')) return;
  if (!context.mounted) return;
  await garden.deletePlant(planting.id);
}
