import 'package:flutter/material.dart';

import 'bed_layout.dart';
import 'db/garden_db.dart';
import 'garden_widgets.dart';
import 'plants_catalog.dart';

class BedSandbox extends StatelessWidget {
  const BedSandbox({
    super.key,
    required this.slots,
    required this.pairs,
    this.onEmpty,
    this.onCrop,
    this.onRemovePlant,
    this.compact = false,
  });

  final List<BedSlot> slots;
  final List<BedPair> pairs;
  final ValueChanged<int>? onEmpty;
  final ValueChanged<Crop>? onCrop;
  final ValueChanged<Planting>? onRemovePlant;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    return AspectRatio(
      aspectRatio: compact ? 1.25 : 1,
      child: Container(
        decoration: BoxDecoration(
          color: const Color(0xFF8D5A32),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: const Color(0xFF6E4324), width: 2),
        ),
        padding: const EdgeInsets.all(8),
        child: GridView.count(
          crossAxisCount: bedColumns,
          physics: const NeverScrollableScrollPhysics(),
          children: [
            for (final slot in slots)
              _Cell(
                slot: slot,
                compact: compact,
                onEmpty: onEmpty,
                onCrop: onCrop,
                onRemovePlant: onRemovePlant,
              ),
          ],
        ),
      ),
    );
  }
}

class _Cell extends StatelessWidget {
  const _Cell({
    required this.slot,
    required this.compact,
    this.onEmpty,
    this.onCrop,
    this.onRemovePlant,
  });

  final BedSlot slot;
  final bool compact;
  final ValueChanged<int>? onEmpty;
  final ValueChanged<Crop>? onCrop;
  final ValueChanged<Planting>? onRemovePlant;

  @override
  Widget build(BuildContext context) {
    final crop = slot.crop;
    final planting = slot.planting;
    if (crop == null) {
      return InkWell(
        onTap: onEmpty == null ? null : () => onEmpty!(slot.index),
        child: Icon(Icons.add, size: compact ? 16 : 28, color: const Color(0xFFF6E7D4)),
      );
    }
    return GestureDetector(
      onTap: onCrop == null ? null : () => onCrop!(crop),
      onLongPress: planting == null || onRemovePlant == null ? null : () => onRemovePlant!(planting),
      child: CropThumb(crop.slug, size: compact ? 28 : 44),
    );
  }
}
