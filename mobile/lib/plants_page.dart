import 'package:flutter/material.dart';

import 'db/knowledge_store.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plant_detail_page.dart';
import 'plants_catalog.dart';

class PlantsPage extends StatefulWidget {
  const PlantsPage({super.key, required this.garden});
  final GardenModel garden;

  @override
  State<PlantsPage> createState() => _PlantsPageState();
}

class _PlantsPageState extends State<PlantsPage> {
  var _query = '';

  @override
  Widget build(BuildContext context) {
    final shown = KnowledgeStore.library.where((crop) => cropMatches(crop, _query)).toList();
    return Scaffold(
      backgroundColor: cropPage,
      body: SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
            child: Text('Plants', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w700, color: gardenInk)),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search vegetables and herbs',
                prefixIcon: Icon(Icons.search),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(16)), borderSide: BorderSide.none),
              ),
              onChanged: (value) => setState(() => _query = value),
            ),
          ),
          Expanded(
            child: GridView.builder(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
              itemCount: shown.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 1.15,
              ),
              itemBuilder: (context, index) {
                final crop = shown[index];
                return Material(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(20),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => PlantDetailPage(crop: crop, garden: widget.garden))),
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          CropThumb(crop.slug, size: 64),
                          const Spacer(),
                          Text(crop.name, style: const TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    ),
    );
  }
}
