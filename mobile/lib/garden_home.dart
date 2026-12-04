import 'package:flutter/material.dart';

import 'backend.dart';
import 'bed_page.dart';
import 'db/garden_db.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plants_catalog.dart';

class GardenHome extends StatelessWidget {
  const GardenHome({super.key, required this.garden});
  final GardenModel garden;

  @override
  Widget build(BuildContext context) {
    final due = garden.dueOn(DateTime.now());
    return SafeArea(
      child: garden.loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
              children: [
                Text('My yard', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w700, color: gardenInk)),
                const SizedBox(height: 4),
                Text(gardenDate(DateTime.now()), style: TextStyle(color: gardenInk.withValues(alpha: 0.62))),
                if (garden.banners.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  ...garden.banners.map((banner) => _BannerCard(banner: banner)),
                ],
                const SizedBox(height: 20),
                const SectionTitle("Today's care"),
                const SizedBox(height: 8),
                _CareCard(garden: garden, due: due),
                const SizedBox(height: 22),
                Row(
                  children: [
                    const Expanded(child: SectionTitle('Beds')),
                    TextButton.icon(
                      onPressed: () => _addBed(context),
                      icon: const Icon(Icons.add),
                      label: const Text('Add bed'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                if (garden.beds.isEmpty)
                  const Text('Add a bed to start planning what goes where.')
                else
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: garden.beds.length,
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      mainAxisSpacing: 12,
                      crossAxisSpacing: 12,
                      childAspectRatio: 0.92,
                    ),
                    itemBuilder: (context, index) {
                      final bed = garden.beds[index];
                      final plants = garden.plantsOf(bed.id);
                      return _BedCard(
                        bed: bed,
                        plants: plants,
                        onTap: () async {
                          await Navigator.push(context, MaterialPageRoute(builder: (_) => BedPage(garden: garden, bed: bed)));
                        },
                      );
                    },
                  ),
              ],
            ),
    );
  }

  Future<void> _addBed(BuildContext context) async {
    final name = await askForName(context, title: 'New bed', hint: 'Back garden');
    if (name == null || name.isEmpty) return;
    await garden.addBed(name);
  }
}

class _CareCard extends StatelessWidget {
  const _CareCard({required this.garden, required this.due});
  final GardenModel garden;
  final List<Planting> due;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: due.isEmpty
          ? const ListTile(
              leading: Icon(Icons.water_drop_outlined, color: gardenGreen),
              title: Text('Nothing to water today'),
              subtitle: Text('Check Tasks when the next reminder comes up.'),
            )
          : Column(
              children: [
                for (final planting in due)
                  CheckboxListTile(
                    value: false,
                    activeColor: gardenGreen,
                    secondary: CropThumb(cropByName(planting.plantName)?.slug),
                    title: Text('Water ${planting.plantName}'),
                    subtitle: Text(garden.beds.where((bed) => bed.id == planting.bedId).map((bed) => bed.name).firstOrNull ?? ''),
                    controlAffinity: ListTileControlAffinity.leading,
                    onChanged: (_) => garden.markWatered(planting.id),
                  ),
              ],
            ),
    );
  }
}

class _BedCard extends StatelessWidget {
  const _BedCard({required this.bed, required this.plants, required this.onTap});
  final Bed bed;
  final List<Planting> plants;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final thumbs = plants.map((p) => cropByName(p.plantName)?.slug).whereType<String>().take(3).toList();
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                height: 64,
                width: double.infinity,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: const Color(0xFFE7F3EA), borderRadius: BorderRadius.circular(16)),
                child: thumbs.isEmpty
                    ? const SizedBox.shrink()
                    : Row(mainAxisAlignment: MainAxisAlignment.center, children: [for (final slug in thumbs) Padding(padding: const EdgeInsets.symmetric(horizontal: 4), child: CropThumb(slug))]),
              ),
              const Spacer(),
              Text(bed.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, color: gardenInk)),
              const SizedBox(height: 2),
              Text(plants.isEmpty ? 'Empty bed' : '${plants.length} plant${plants.length == 1 ? '' : 's'}', style: TextStyle(color: gardenInk.withValues(alpha: 0.62))),
            ],
          ),
        ),
      ),
    );
  }
}

class _BannerCard extends StatelessWidget {
  const _BannerCard({required this.banner});
  final AppBanner banner;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Material(
        color: const Color(0xFFE7F3EA),
        borderRadius: BorderRadius.circular(16),
        child: ListTile(
          title: Text(banner.title),
          subtitle: Text(banner.body, maxLines: 2, overflow: TextOverflow.ellipsis),
          trailing: const Icon(Icons.chevron_right),
          onTap: () {
            Navigator.push(context, MaterialPageRoute(builder: (_) => _BannerPage(banner: banner)));
          },
        ),
      ),
    );
  }
}

class _BannerPage extends StatelessWidget {
  const _BannerPage({required this.banner});
  final AppBanner banner;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(banner.title)),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text(banner.body),
          if (banner.ctaLabel != null) ...[
            const SizedBox(height: 24),
            Text(banner.ctaLabel!, style: const TextStyle(fontWeight: FontWeight.w600)),
            if (banner.ctaUrl != null) Text(banner.ctaUrl!),
          ],
        ],
      ),
    );
  }
}
