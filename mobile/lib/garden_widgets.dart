import 'package:flutter/material.dart';

import 'db/knowledge_store.dart';
import 'garden_model.dart';
import 'plants_catalog.dart';
import 'sow.dart';

const gardenCream = Color(0xFFF4F1EA);
const gardenGreen = Color(0xFF2E8747);
const gardenInk = Color(0xFF1F2A22);
const cropGreen = Color(0xFF2F9E44);
const cropGreenButton = Color(0xFF3CCB4C);
const cropOrange = Color(0xFFF0A23A);
const cropPage = Color(0xFFF6F7F4);
const cropMuted = Color(0xFF8B918A);

String gardenDate(DateTime day) {
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return '${weekdays[day.weekday - 1]} ${day.day} ${months[day.month - 1]}';
}

Future<String?> askForName(BuildContext context, {required String title, required String hint, String initial = ''}) {
  final controller = TextEditingController(text: initial);
  return showDialog<String>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(title),
      content: TextField(controller: controller, autofocus: true, decoration: InputDecoration(hintText: hint)),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        FilledButton(onPressed: () => Navigator.pop(context, controller.text.trim()), child: const Text('Save')),
      ],
    ),
  );
}

Future<bool> confirmRemove(BuildContext context, {required String title, required String message}) async {
  final answer = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(title),
      content: Text(message),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
        FilledButton(
          style: FilledButton.styleFrom(backgroundColor: const Color(0xFFE03131)),
          onPressed: () => Navigator.pop(context, true),
          child: const Text('Delete'),
        ),
      ],
    ),
  );
  return answer == true;
}

Future<bool> confirmBedConflicts(BuildContext context, Crop crop, Iterable<String> plantedNames) async {
  final hits = bedConflicts(crop, plantedNames);
  if (hits.isEmpty) return true;
  final answer = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Keep these apart'),
      content: Text(hits.map((item) => '${item.name}. ${item.reason}').join('\n\n')),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
        FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Add anyway')),
      ],
    ),
  );
  return answer == true;
}

class CropThumb extends StatelessWidget {
  const CropThumb(this.slug, {super.key, this.size = 44});
  final String? slug;
  final double size;

  @override
  Widget build(BuildContext context) {
    if (slug == null) return SizedBox(width: size, height: size);
    return ClipRRect(
      borderRadius: BorderRadius.circular(10),
      child: Image.asset(
        'assets/crops/$slug.jpg',
        width: size,
        height: size,
        fit: BoxFit.cover,
        errorBuilder: (_, _, _) => Container(width: size, height: size, color: const Color(0xFFE7F6EA)),
      ),
    );
  }
}

Future<Crop?> pickCrop(BuildContext context, {Set<String> companionSlugs = const {}}) {
  return showModalBottomSheet<Crop>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    builder: (context) => _PickCropSheet(companionSlugs: companionSlugs),
  );
}

class _PickCropSheet extends StatefulWidget {
  const _PickCropSheet({required this.companionSlugs});
  final Set<String> companionSlugs;

  @override
  State<_PickCropSheet> createState() => _PickCropSheetState();
}

class _PickCropSheetState extends State<_PickCropSheet> {
  var _query = '';

  @override
  Widget build(BuildContext context) {
    final shown = KnowledgeStore.library.where((crop) => cropMatches(crop, _query)).toList()
      ..sort((a, b) {
        final aBoost = widget.companionSlugs.contains(a.slug);
        final bBoost = widget.companionSlugs.contains(b.slug);
        if (aBoost == bBoost) return a.name.compareTo(b.name);
        return aBoost ? -1 : 1;
      });
    return SizedBox(
      height: MediaQuery.sizeOf(context).height * 0.72,
      child: Column(
        children: [
          const SizedBox(height: 12),
          const Text('Choose a plant', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16, color: gardenInk)),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search veggies...',
                prefixIcon: Icon(Icons.search),
                filled: true,
                fillColor: Color(0xFFF6F7F4),
                border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(16)), borderSide: BorderSide.none),
              ),
              onChanged: (value) => setState(() => _query = value),
            ),
          ),
          Expanded(
            child: ListView(
              children: [
                for (final crop in shown)
                  ListTile(
                    tileColor: widget.companionSlugs.contains(crop.slug) ? const Color(0xFFE7F6EA) : null,
                    leading: CropThumb(crop.slug),
                    title: Text(crop.name),
                    subtitle: Text(
                      widget.companionSlugs.contains(crop.slug) ? 'Companion boost · ${crop.harvest}' : crop.harvest,
                      style: widget.companionSlugs.contains(crop.slug) ? const TextStyle(color: cropGreen, fontWeight: FontWeight.w700) : null,
                    ),
                    onTap: () => Navigator.pop(context, crop),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

Future<void> addCropToGarden(BuildContext context, GardenModel garden, Crop crop) async {
  var beds = garden.beds;
  if (beds.isEmpty) {
    final name = await askForName(context, title: 'New bed', hint: 'Back garden');
    if (name == null || name.isEmpty || !context.mounted) return;
    await garden.addBed(name);
    beds = garden.beds;
  }
  if (!context.mounted) return;
  final bedId = beds.length == 1
      ? beds.first.id
      : await showModalBottomSheet<int>(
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
  if (!await confirmBedConflicts(context, crop, planted)) return;
  await garden.addPlant(bedId: bedId, crop: crop);
}

String easeLabel(Crop crop) => crop.waterEveryDays >= 3 ? 'Easy' : 'Regular';

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Text(text, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700, color: gardenInk));
  }
}
