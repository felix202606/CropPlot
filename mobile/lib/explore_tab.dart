import 'package:flutter/material.dart';

import 'db/knowledge_store.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'home_tab.dart';
import 'place_weather.dart';
import 'plant_detail_page.dart';
import 'plants_catalog.dart';
import 'sow.dart';

const _months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

class ExploreTab extends StatefulWidget {
  const ExploreTab({super.key, required this.garden});
  final GardenModel garden;

  @override
  State<ExploreTab> createState() => _ExploreTabState();
}

class _ExploreTabState extends State<ExploreTab> {
  late int _month = DateTime.now().month;
  var _filter = 0;
  double? _latitude;

  @override
  void initState() {
    super.initState();
    localConditions().then((value) {
      if (!mounted) return;
      setState(() => _latitude = value.latitude);
    });
  }

  static const _sections = <(String, List<String>)>[
    ('Cooking spices', ['basil', 'mint', 'cilantro', 'rosemary', 'chili-pepper']),
    ('Fruiting crops', ['tomato', 'bell-pepper', 'eggplant', 'zucchini', 'cucumber', 'pumpkin', 'watermelon', 'strawberry']),
    ('Leaves and regrow', ['lettuce', 'spinach', 'kale', 'swiss-chard', 'arugula', 'bok-choy', 'cabbage', 'broccoli', 'spring-onion', 'garlic', 'onion']),
    ('Roots and pods', ['carrot', 'radish', 'beetroot', 'potato', 'bean', 'pea']),
  ];

  @override
  Widget build(BuildContext context) {
    final crops = _visible();
    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 0, 36),
        children: [
          Row(
            children: [
              const Text('What to grow in', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: gardenInk)),
              const SizedBox(width: 10),
              _MonthChip(label: _months[_month - 1], onPick: (month) => setState(() => _month = month)),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              _FilterChip(label: 'All', selected: _filter == 0, onTap: () => setState(() => _filter = 0)),
              _FilterChip(label: 'Start indoors', selected: _filter == 1, onTap: () => setState(() => _filter = 1)),
              _FilterChip(label: 'Plant outside', selected: _filter == 2, onTap: () => setState(() => _filter = 2)),
            ],
          ),
          const SizedBox(height: 14),
          SizedBox(
            height: 168,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: crops.length,
              separatorBuilder: (_, _) => const SizedBox(width: 12),
              itemBuilder: (context, index) => _PhotoName(crop: crops[index], garden: widget.garden),
            ),
          ),
          const SizedBox(height: 22),
          for (final section in _sections) ...[
            Text(section.$1, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: gardenInk)),
            const SizedBox(height: 12),
            SizedBox(
              height: 168,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [
                  for (final slug in section.$2)
                    if (_crop(slug) case final crop?)
                      Padding(
                        padding: const EdgeInsets.only(right: 14),
                        child: SizedBox(
                          width: 124,
                          child: InkWell(
                            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => PlantDetailPage(crop: crop, garden: widget.garden))),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                PhotoTile(crop: crop, size: 124),
                                const SizedBox(height: 8),
                                Text(crop.name, maxLines: 2, style: const TextStyle(fontWeight: FontWeight.w600, color: gardenInk)),
                              ],
                            ),
                          ),
                        ),
                      ),
                ],
              ),
            ),
            const SizedBox(height: 18),
          ],
        ],
      ),
    );
  }

  List<Crop> _visible() {
    final all = KnowledgeStore.library;
    if (_filter == 1) return all.where((crop) => crop.timing == 'warm').toList();
    if (_filter == 2) {
      return all.where((crop) => crop.timing == 'cool' || crop.timing == 'either' || crop.timing == 'tuber' || crop.timing == 'clove').toList();
    }
    return all.where((crop) => cropInSeason(crop, _month, _latitude)).toList();
  }

  Crop? _crop(String slug) {
    for (final crop in KnowledgeStore.library) {
      if (crop.slug == slug) return crop;
    }
    return null;
  }
}

class _PhotoName extends StatelessWidget {
  const _PhotoName({required this.crop, required this.garden});
  final Crop crop;
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => PlantDetailPage(crop: crop, garden: garden))),
      child: SizedBox(
        width: 124,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            PhotoTile(crop: crop, size: 124),
            const SizedBox(height: 8),
            Text(crop.name, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, color: gardenInk)),
          ],
        ),
      ),
    );
  }
}

class _MonthChip extends StatelessWidget {
  const _MonthChip({required this.label, required this.onPick});
  final String label;
  final ValueChanged<int> onPick;

  @override
  Widget build(BuildContext context) {
    return PopupMenuButton<int>(
      onSelected: onPick,
      itemBuilder: (context) => [for (var i = 0; i < _months.length; i++) PopupMenuItem(value: i + 1, child: Text(_months[i]))],
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), border: Border.all(color: cropGreen, width: 1.4)),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(label, style: const TextStyle(color: cropGreen, fontWeight: FontWeight.w700)),
            const Icon(Icons.expand_more, color: cropGreen, size: 18),
          ],
        ),
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  const _FilterChip({required this.label, required this.selected, required this.onTap});
  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(right: 16),
      child: InkWell(
        onTap: onTap,
        child: Column(
          children: [
            Text(label, style: TextStyle(color: selected ? gardenInk : cropMuted, fontWeight: selected ? FontWeight.w800 : FontWeight.w600)),
            const SizedBox(height: 6),
            Container(height: 3, width: 28, color: selected ? cropGreen : Colors.transparent),
          ],
        ),
      ),
    );
  }
}
