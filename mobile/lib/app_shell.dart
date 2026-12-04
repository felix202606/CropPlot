import 'package:flutter/material.dart';

import 'diagnose_tab.dart';
import 'explore_tab.dart';
import 'garden_model.dart';
import 'garden_tab.dart';
import 'garden_widgets.dart';
import 'home_tab.dart';
import 'scan_tab.dart';

class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  final _garden = GardenModel();
  var _index = 0;

  @override
  void initState() {
    super.initState();
    _garden.load();
  }

  @override
  void dispose() {
    _garden.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _garden,
      builder: (context, _) {
        return Scaffold(
          backgroundColor: cropPage,
          body: IndexedStack(
            index: _index,
            children: [
              HomeTab(garden: _garden),
              GardenTab(garden: _garden),
              ScanTab(garden: _garden),
              ExploreTab(garden: _garden),
              DiagnoseTab(garden: _garden),
            ],
          ),
          bottomNavigationBar: _CropNav(
            index: _index,
            onSelect: (index) => setState(() => _index = index),
          ),
        );
      },
    );
  }
}

class _CropNav extends StatelessWidget {
  const _CropNav({required this.index, required this.onSelect});
  final int index;
  final ValueChanged<int> onSelect;

  @override
  Widget build(BuildContext context) {
    const items = [
      (Icons.home_outlined, Icons.home, 'Home', 0),
      (Icons.yard_outlined, Icons.yard, 'My Yard', 1),
      (Icons.explore_outlined, Icons.explore, 'Explore', 3),
      (Icons.medical_services_outlined, Icons.medical_services, 'Diagnose', 4),
    ];
    final bottom = MediaQuery.paddingOf(context).bottom;
    return SizedBox(
      height: 108 + bottom,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            height: 64 + bottom,
            child: Material(
              color: Colors.white,
              elevation: 10,
              shadowColor: const Color(0x14000000),
              child: Padding(
                padding: EdgeInsets.only(bottom: bottom, left: 4, right: 4),
                child: Row(
                  children: [
                    for (final item in items.take(2)) _NavItem(item: item, selected: index == item.$4, onTap: () => onSelect(item.$4)),
                    Expanded(
                      child: InkWell(
                        onTap: () => onSelect(2),
                        child: Align(
                          alignment: Alignment.bottomCenter,
                          child: Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: Text('Scan', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: index == 2 ? cropGreen : cropMuted)),
                          ),
                        ),
                      ),
                    ),
                    for (final item in items.skip(2)) _NavItem(item: item, selected: index == item.$4, onTap: () => onSelect(item.$4)),
                  ],
                ),
              ),
            ),
          ),
          Positioned(
            top: 6,
            left: 0,
            right: 0,
            child: Center(
              child: _ScanOrb(selected: index == 2, onTap: () => onSelect(2)),
            ),
          ),
        ],
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  const _NavItem({required this.item, required this.selected, required this.onTap});
  final (IconData, IconData, String, int) item;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            item.$4 == 4 ? _DiagnoseIcon(selected: selected) : Icon(selected ? item.$2 : item.$1, color: selected ? cropGreen : cropMuted, size: 24),
            const SizedBox(height: 2),
            Text(item.$3, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: selected ? cropGreen : cropMuted)),
          ],
        ),
      ),
    );
  }
}

class _DiagnoseIcon extends StatelessWidget {
  const _DiagnoseIcon({required this.selected});
  final bool selected;

  @override
  Widget build(BuildContext context) {
    final ink = selected ? cropGreen : cropMuted;
    const red = Color(0xFFE03131);
    return SizedBox(
      width: 26,
      height: 24,
      child: Column(
        children: [
          Container(
            width: 11,
            height: 4,
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(color: ink, width: 2.2),
                left: BorderSide(color: ink, width: 2.2),
                right: BorderSide(color: ink, width: 2.2),
              ),
              borderRadius: const BorderRadius.vertical(top: Radius.circular(3)),
            ),
          ),
          Expanded(
            child: Container(
              width: 26,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: selected ? const Color(0xFFE7F6EA) : Colors.white,
                border: Border.all(color: ink, width: 2.2),
                borderRadius: BorderRadius.circular(4),
              ),
              child: const Stack(
                alignment: Alignment.center,
                children: [
                  DecoratedBox(
                    decoration: BoxDecoration(color: red, borderRadius: BorderRadius.all(Radius.circular(1.2))),
                    child: SizedBox(width: 14, height: 4.5),
                  ),
                  DecoratedBox(
                    decoration: BoxDecoration(color: red, borderRadius: BorderRadius.all(Radius.circular(1.2))),
                    child: SizedBox(width: 4.5, height: 14),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ScanOrb extends StatelessWidget {
  const _ScanOrb({required this.selected, required this.onTap});
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 68,
        height: 68,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF6BE27A), Color(0xFF1B7A34)],
          ),
          border: Border.all(color: Colors.white, width: 3),
          boxShadow: [
            BoxShadow(color: const Color(0xFF2F9E44).withValues(alpha: selected ? 0.55 : 0.38), blurRadius: 18, spreadRadius: selected ? 3 : 1),
            const BoxShadow(color: Color(0x332F9E44), blurRadius: 8, offset: Offset(0, 4)),
          ],
        ),
        child: const Icon(Icons.photo_camera, color: Colors.white, size: 30),
      ),
    );
  }
}
