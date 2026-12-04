import 'package:flutter/material.dart';

import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plants_catalog.dart';

class TasksPage extends StatelessWidget {
  const TasksPage({super.key, required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    final due = garden.dueOn(DateTime.now());
    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
        children: [
          Text('Tasks', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w700, color: gardenInk)),
          const SizedBox(height: 4),
          Text(gardenDate(DateTime.now()), style: TextStyle(color: gardenInk.withValues(alpha: 0.62))),
          const SizedBox(height: 20),
          if (due.isEmpty)
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
              child: const Text("You're caught up. Watering reminders show up here on the day they're due."),
            )
          else
            Container(
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
              child: Column(
                children: [
                  for (final planting in due)
                    CheckboxListTile(
                      value: false,
                      activeColor: gardenGreen,
                      secondary: CropThumb(cropByName(planting.plantName)?.slug),
                      title: Text('Water ${planting.plantName}'),
                      subtitle: Text('Every ${planting.waterEveryDays} day${planting.waterEveryDays == 1 ? '' : 's'}'),
                      controlAffinity: ListTileControlAffinity.leading,
                      onChanged: (_) => garden.markWatered(planting.id),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
