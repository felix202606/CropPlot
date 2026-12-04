import 'package:flutter/material.dart';

import 'bed_layout.dart';
import 'bed_page.dart';
import 'bed_sandbox.dart';
import 'db/garden_db.dart';
import 'db/knowledge_store.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'home_tab.dart';
import 'purchases.dart';

const freeBedLimit = 2;

class GardenTab extends StatelessWidget {
  const GardenTab({super.key, required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    if (garden.loading) return const SafeArea(child: Center(child: CircularProgressIndicator()));
    final beds = garden.beds;
    final crops = garden.plantings.length;
    final boosts = companionBoosts(garden.plantings);
    return SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 16, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Expanded(child: Text('My Yard', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: gardenInk))),
                    _NewBedButton(onPressed: () => _newBed(context)),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  '${_count(beds.length, 'Bed', 'Beds')} · ${_count(crops, 'Active Crop', 'Active Crops')} · ${_count(boosts, 'Companion Boost', 'Companion Boosts')}',
                  style: const TextStyle(color: cropMuted, fontSize: 13, height: 1.3),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Expanded(
            child: beds.isEmpty
                ? const Center(child: Padding(padding: EdgeInsets.all(32), child: Text('No beds yet. Use New Bed.', textAlign: TextAlign.center, style: TextStyle(color: cropMuted, height: 1.4))))
                : ListView(
                    padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                    children: [
                      for (final bed in beds) _BedCard(garden: garden, bed: bed),
                    ],
                  ),
          ),
        ],
      ),
    );
  }

  Future<void> _newBed(BuildContext context) async {
    if (garden.pro != true && garden.beds.length >= freeBedLimit) {
      await presentCropPlotPaywall();
      await garden.refresh();
      return;
    }
    final name = await askForName(context, title: 'New bed', hint: 'Herb patch');
    if (name == null || name.isEmpty) return;
    await garden.addBed(name);
  }
}

String _count(int n, String one, String many) => '$n ${n == 1 ? one : many}';

class _NewBedButton extends StatelessWidget {
  const _NewBedButton({required this.onPressed});
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: cropGreen,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(20),
        child: const Padding(
          padding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.add, color: Colors.white, size: 16),
              SizedBox(width: 2),
              Text('New Bed', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 13)),
            ],
          ),
        ),
      ),
    );
  }
}

class _BedCard extends StatelessWidget {
  const _BedCard({required this.garden, required this.bed});
  final GardenModel garden;
  final Bed bed;

  @override
  Widget build(BuildContext context) {
    final plants = garden.plantsOf(bed.id);
    final slots = layoutBed(plants);
    final crops = [for (final slot in slots) if (slot.crop != null) slot.crop!];
    final pace = _nextHarvest(plants);
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Material(
        color: Colors.white,
        borderRadius: BorderRadius.circular(22),
        child: InkWell(
          borderRadius: BorderRadius.circular(22),
          onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => BedPage(garden: garden, bed: bed))),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 12, 12, 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                BedSandbox(slots: slots, pairs: bedPairs(slots), compact: true),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(child: Text(bed.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: gardenInk))),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(color: const Color(0xFFF4EFE4), borderRadius: BorderRadius.circular(8)),
                      child: Text(sunLabel(crops), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF8A5A2B))),
                    ),
                    IconButton(
                      tooltip: 'Bed',
                      visualDensity: VisualDensity.compact,
                      onPressed: () => bedActions(context, garden, bed),
                      icon: const Icon(Icons.more_horiz, color: cropMuted),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                _HarvestBar(progress: pace?.progress ?? 0),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Expanded(child: Text(_harvestCaption(pace), style: const TextStyle(color: cropMuted, fontSize: 13))),
                    TextButton.icon(
                      onPressed: () => plantInBed(context, garden, bed),
                      icon: const Icon(Icons.add, size: 16),
                      label: const Text('Plant'),
                      style: TextButton.styleFrom(foregroundColor: cropGreen, visualDensity: VisualDensity.compact),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _HarvestPace {
  const _HarvestPace(this.remaining, this.progress);
  final int remaining;
  final double progress;
}

_HarvestPace? _nextHarvest(List<Planting> plants) {
  _HarvestPace? best;
  final today = DateTime.now();
  for (final planting in plants) {
    final crop = KnowledgeStore.byName(planting.plantName);
    if (crop == null) continue;
    final total = harvestSpanDays(crop.harvest);
    if (total <= 0) continue;
    final grown = DateTime(today.year, today.month, today.day).difference(DateTime(planting.plantedOn.year, planting.plantedOn.month, planting.plantedOn.day)).inDays;
    final remaining = total - grown;
    final progress = (grown / total).clamp(0.0, 1.0);
    if (best == null || remaining < best.remaining) best = _HarvestPace(remaining, progress);
  }
  return best;
}

String _harvestCaption(_HarvestPace? pace) {
  if (pace == null) return 'Plant something to start the harvest clock';
  if (pace.remaining <= 0) return 'Ready to harvest';
  if (pace.remaining == 1) return 'Next harvest in 1 day';
  return 'Next harvest in ${pace.remaining} days';
}

class _HarvestBar extends StatelessWidget {
  const _HarvestBar({required this.progress});
  final double progress;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        return Container(
          height: 6,
          decoration: BoxDecoration(color: const Color(0xFFE7EBE4), borderRadius: BorderRadius.circular(4)),
          alignment: Alignment.centerLeft,
          child: Container(
            width: constraints.maxWidth * progress.clamp(0.0, 1.0),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(4),
              gradient: const LinearGradient(colors: [cropOrange, cropGreen]),
            ),
          ),
        );
      },
    );
  }
}
