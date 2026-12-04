import 'dart:async';

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import 'db/knowledge_store.dart';
import 'account_page.dart';
import 'backend.dart';
import 'place_weather.dart';
import 'garden_model.dart';
import 'garden_widgets.dart';
import 'plant_detail_page.dart';
import 'plants_catalog.dart';

const _months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

class HomeTab extends StatefulWidget {
  const HomeTab({super.key, required this.garden});
  final GardenModel garden;

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  late int _month = DateTime.now().month;
  var _more = false;
  var _place = 'LOCATING';
  String? _weather;
  List<HomeSlide> _slides = [];

  @override
  void initState() {
    super.initState();
    localConditions().then((value) {
      if (!mounted) return;
      setState(() {
        _place = value.place;
        _weather = value.weather;
      });
    });
    _loadSlides();
  }

  @override
  void didUpdateWidget(HomeTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.garden.language != widget.garden.language) _loadSlides();
  }

  List<_BannerFrame> get _frames {
    const assets = ['assets/crops/lettuce.jpg', 'assets/crops/tomato.jpg', 'assets/crops/strawberry.jpg'];
    return [
      for (var slot = 1; slot <= 3; slot++)
        _frameFor(slot) ?? _BannerFrame(asset: assets[slot - 1]),
    ];
  }

  _BannerFrame? _frameFor(int slot) {
    for (final slide in _slides) {
      if (slide.slot == slot) return _BannerFrame(url: slide.imageUrl, link: slide.linkUrl);
    }
    return null;
  }

  Future<void> _loadSlides() async {
    try {
      final slides = await homeSlides(widget.garden.language);
      if (!mounted) return;
      setState(() => _slides = slides);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final garden = widget.garden;
    final due = garden.dueOn(DateTime.now());
    final countdown = _countdown(garden);
    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: [
          Row(
            children: [
              const Icon(Icons.location_on, color: cropGreen, size: 22),
              const SizedBox(width: 4),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(_place, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, letterSpacing: 0.6, color: gardenInk)),
                    if (_weather != null)
                      Text(_weather!, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: cropMuted, fontSize: 13, fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
              IconButton(
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => AccountPage(garden: garden))),
                icon: const Icon(Icons.settings_outlined, color: gardenInk),
              ),
            ],
          ),
          const SizedBox(height: 12),
          _BannerCarousel(frames: _frames),
          const SizedBox(height: 22),
          Row(
            children: [
              const Text('Checklist for', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: gardenInk)),
              const SizedBox(width: 10),
              _MonthChip(
                label: _months[_month - 1],
                onPick: (month) => setState(() => _month = month),
              ),
            ],
          ),
          const SizedBox(height: 12),
          _CheckCard(
            icon: Icons.water_drop_outlined,
            title: due.isEmpty ? 'No watering due today' : 'Water ${due.length} plant${due.length == 1 ? '' : 's'} today',
            onTap: () {},
          ),
          _CheckCard(
            icon: Icons.spa_outlined,
            title: 'Sow ${_sowName()} in ${_months[_month - 1]}',
            onTap: () => _openSlug(_sowSlug()),
          ),
          _CheckCard(
            icon: Icons.park_outlined,
            title: 'Basil is the best neighbour for tomato',
            onTap: () => _openSlug('basil'),
          ),
          if (_more)
            _CheckCard(
              icon: Icons.ac_unit_outlined,
              title: 'Use the saved zone for a sowing window',
              onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => AccountPage(garden: garden))),
            ),
          TextButton(
            onPressed: () => setState(() => _more = !_more),
            child: Text(_more ? 'Show less' : 'Show more', style: const TextStyle(color: cropGreen, fontWeight: FontWeight.w700)),
          ),
          const SizedBox(height: 8),
          const Text('Harvest countdown', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: gardenInk)),
          const SizedBox(height: 12),
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 280),
            child: countdown.isEmpty
                ? _StartBedCard(key: const ValueKey('start'), month: _months[_month - 1], onTap: _startBed)
                : SizedBox(
                    key: const ValueKey('countdown'),
                    height: 214,
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: countdown.length,
                      separatorBuilder: (_, _) => const SizedBox(width: 12),
                      itemBuilder: (context, index) => _HarvestCard(item: countdown[index], onTap: () => _open(countdown[index].crop)),
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  List<_HarvestItem> _countdown(GardenModel garden) {
    final items = <_HarvestItem>[];
    for (final planting in garden.plantings) {
      final crop = KnowledgeStore.byName(planting.plantName);
      if (crop == null) continue;
      final total = harvestSpanDays(crop.harvest);
      final grown = DateTime.now().difference(DateTime(planting.plantedOn.year, planting.plantedOn.month, planting.plantedOn.day)).inDays;
      final remaining = total - grown;
      items.add(_HarvestItem(
        crop: crop,
        bedName: _bedName(garden, planting.bedId),
        remaining: remaining,
        progress: (grown / total).clamp(0, 1).toDouble(),
      ));
    }
    items.sort((a, b) => a.remaining.compareTo(b.remaining));
    return items.take(4).toList();
  }

  String _bedName(GardenModel garden, int bedId) {
    for (final bed in garden.beds) {
      if (bed.id == bedId) return bed.name;
    }
    return 'My yard';
  }

  Future<void> _startBed() async {
    final crop = await pickCrop(context);
    if (crop == null || !mounted) return;
    await addCropToGarden(context, widget.garden, crop);
  }

  String _sowSlug() => _month >= 9 || _month <= 3 ? 'radish' : 'tomato';

  String _sowName() => _find(_sowSlug())?.name ?? 'Radish';

  Crop? _find(String slug) {
    for (final crop in KnowledgeStore.library) {
      if (crop.slug == slug) return crop;
    }
    return null;
  }

  void _openSlug(String slug) {
    final crop = _find(slug);
    if (crop != null) _open(crop);
  }

  void _open(Crop crop) {
    Navigator.push(context, MaterialPageRoute(builder: (_) => PlantDetailPage(crop: crop, garden: widget.garden)));
  }
}

class _BannerFrame {
  const _BannerFrame({this.url, this.asset, this.link});
  final String? url;
  final String? asset;
  final String? link;
}

class _BannerCarousel extends StatefulWidget {
  const _BannerCarousel({required this.frames});
  final List<_BannerFrame> frames;

  @override
  State<_BannerCarousel> createState() => _BannerCarouselState();
}

class _BannerCarouselState extends State<_BannerCarousel> {
  late final PageController _page = PageController();
  Timer? _timer;
  var _index = 0;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 4), (_) => _advance());
  }

  @override
  void didUpdateWidget(_BannerCarousel oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (_index >= widget.frames.length) _index = 0;
  }

  void _advance() {
    if (!mounted || widget.frames.length < 2) return;
    final next = (_index + 1) % widget.frames.length;
    _page.animateToPage(next, duration: const Duration(milliseconds: 350), curve: Curves.easeOut);
  }

  @override
  void dispose() {
    _timer?.cancel();
    _page.dispose();
    super.dispose();
  }

  Future<void> _open(_BannerFrame slide) async {
    final link = slide.link;
    if (link == null) return;
    final uri = Uri.tryParse(link);
    if (uri == null || (uri.scheme != 'https' && uri.scheme != 'http')) return;
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 148,
          child: PageView.builder(
            controller: _page,
            itemCount: widget.frames.length,
            onPageChanged: (index) => setState(() => _index = index),
            itemBuilder: (context, index) {
              final slide = widget.frames[index];
              final image = slide.url != null
                  ? Image.network(slide.url!, width: double.infinity, height: 148, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox.expand())
                  : Image.asset(slide.asset!, width: double.infinity, height: 148, fit: BoxFit.cover);
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(28),
                  child: Material(
                    color: const Color(0xFFE7F6EA),
                    child: InkWell(onTap: () => _open(slide), child: image),
                  ),
                ),
              );
            },
          ),
        ),
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            for (var i = 0; i < widget.frames.length; i++)
              Container(
                width: i == _index ? 16 : 6,
                height: 6,
                margin: const EdgeInsets.symmetric(horizontal: 3),
                decoration: BoxDecoration(
                  color: i == _index ? cropGreen : const Color(0xFFD5DBD3),
                  borderRadius: BorderRadius.circular(6),
                ),
              ),
          ],
        ),
      ],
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

int harvestSpanDays(String harvest) {
  final lower = harvest.toLowerCase();
  final number = RegExp(r'(\d+)').firstMatch(lower);
  final value = number == null ? 60 : int.parse(number.group(1)!);
  if (lower.contains('month')) return value * 30;
  return value;
}

class _HarvestItem {
  const _HarvestItem({required this.crop, required this.bedName, required this.remaining, required this.progress});
  final Crop crop;
  final String bedName;
  final int remaining;
  final double progress;
}

class _HarvestCard extends StatelessWidget {
  const _HarvestCard({required this.item, required this.onTap});
  final _HarvestItem item;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final days = item.remaining;
    final label = days <= 0 ? 'Ready' : (days == 1 ? 'In 1 Day' : 'In $days Days');
    return InkWell(
      onTap: onTap,
      child: SizedBox(
        width: 150,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                PhotoTile(crop: item.crop, size: 150),
                Positioned(
                  top: 8,
                  right: 8,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: cropOrange, borderRadius: BorderRadius.circular(20)),
                    child: Text(label, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w800)),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(item.crop.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, color: gardenInk)),
            const SizedBox(height: 2),
            Text(item.bedName, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, color: cropMuted)),
            const Spacer(),
            ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: SizedBox(
                height: 4,
                width: 150,
                child: Stack(
                  children: [
                    const ColoredBox(color: Color(0xFFE4E8E2), child: SizedBox.expand()),
                    FractionallySizedBox(
                      widthFactor: item.progress,
                      child: const DecoratedBox(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(colors: [Color(0xFFF0A23A), Color(0xFF2F9E44)]),
                        ),
                        child: SizedBox.expand(),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StartBedCard extends StatelessWidget {
  const _StartBedCard({super.key, required this.month, required this.onTap});
  final String month;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(22),
      child: InkWell(
        borderRadius: BorderRadius.circular(22),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Start Your First Bed', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: gardenInk)),
              const SizedBox(height: 6),
              Text('Pick 3 easy crops for $month', style: const TextStyle(color: cropMuted, height: 1.3)),
            ],
          ),
        ),
      ),
    );
  }
}

class _CheckCard extends StatelessWidget {
  const _CheckCard({required this.icon, required this.title, required this.onTap});
  final IconData icon;
  final String title;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Material(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        child: InkWell(
          borderRadius: BorderRadius.circular(18),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
            child: Row(
              children: [
                CircleAvatar(backgroundColor: const Color(0xFFF3F5F1), child: Icon(icon, color: gardenInk, size: 20)),
                const SizedBox(width: 12),
                Expanded(child: Text(title, style: const TextStyle(fontWeight: FontWeight.w600, color: gardenInk))),
                const Icon(Icons.chevron_right, color: cropMuted),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class PhotoTile extends StatelessWidget {
  const PhotoTile({super.key, required this.crop, this.size = 108});
  final Crop crop;
  final double size;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(18),
      child: Image.asset(
        'assets/crops/${crop.slug}.jpg',
        width: size,
        height: size,
        fit: BoxFit.cover,
        errorBuilder: (_, _, _) => Container(width: size, height: size, color: const Color(0xFFE7F6EA)),
      ),
    );
  }
}

