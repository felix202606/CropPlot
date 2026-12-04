import 'db/garden_db.dart';
import 'db/knowledge_store.dart';
import 'plants_catalog.dart';

const bedColumns = 3;
const bedRows = 3;
const bedCells = bedColumns * bedRows;

enum PairLink { none, companion, conflict }

class BedSlot {
  const BedSlot(this.index, this.planting, this.crop);
  final int index;
  final Planting? planting;
  final Crop? crop;
}

class BedPair {
  const BedPair(this.a, this.b, this.link);
  final int a;
  final int b;
  final PairLink link;
}

bool cropNamesMatch(String neighbour, Crop crop) {
  final left = _words(neighbour);
  if (left.isEmpty) return false;
  final right = {..._words(crop.name), for (final alias in crop.aliases) ..._words(alias)};
  return left.any(right.contains);
}

Set<String> _words(String value) {
  return value.toLowerCase().split(RegExp(r'[^a-z]+')).where((word) => word.length > 2).toSet();
}

PairLink pairLink(Crop? a, Crop? b) {
  if (a == null || b == null) return PairLink.none;
  final conflict = a.avoid.any((item) => cropNamesMatch(item.name, b)) || b.avoid.any((item) => cropNamesMatch(item.name, a));
  if (conflict) return PairLink.conflict;
  final companion = a.good.any((item) => cropNamesMatch(item.name, b)) || b.good.any((item) => cropNamesMatch(item.name, a));
  return companion ? PairLink.companion : PairLink.none;
}

List<BedSlot> layoutBed(List<Planting> plants) {
  final placed = List<Planting?>.filled(bedCells, null);
  final waiting = <Planting>[];
  for (final planting in plants) {
    final index = planting.cellIndex;
    if (index != null && index >= 0 && index < bedCells && placed[index] == null) {
      placed[index] = planting;
    } else {
      waiting.add(planting);
    }
  }
  for (final planting in waiting) {
    final index = placed.indexOf(null);
    if (index < 0) break;
    placed[index] = planting;
  }
  return [
    for (var i = 0; i < bedCells; i++)
      BedSlot(i, placed[i], placed[i] == null ? null : KnowledgeStore.byName(placed[i]!.plantName)),
  ];
}

List<BedPair> bedPairs(List<BedSlot> slots) {
  final pairs = <BedPair>[];
  for (var row = 0; row < bedRows; row++) {
    for (var column = 0; column < bedColumns; column++) {
      final index = row * bedColumns + column;
      if (column + 1 < bedColumns) pairs.add(_pair(slots, index, index + 1));
      if (row + 1 < bedRows) pairs.add(_pair(slots, index, index + bedColumns));
    }
  }
  return pairs.where((pair) => pair.link != PairLink.none).toList();
}

BedPair _pair(List<BedSlot> slots, int a, int b) {
  return BedPair(a, b, pairLink(slots[a].crop, slots[b].crop));
}

int companionBoosts(Iterable<Planting> plantings) {
  final byBed = <int, List<Planting>>{};
  for (final planting in plantings) {
    byBed.putIfAbsent(planting.bedId, () => []).add(planting);
  }
  var count = 0;
  for (final plants in byBed.values) {
    count += bedPairs(layoutBed(plants)).where((pair) => pair.link == PairLink.companion).length;
  }
  return count;
}

Set<String> companionSlugsFor(Iterable<Crop> planted) {
  final slugs = <String>{};
  for (final candidate in KnowledgeStore.library) {
    if (planted.any((crop) => crop.slug == candidate.slug)) continue;
    if (planted.any((crop) => pairLink(crop, candidate) == PairLink.companion)) slugs.add(candidate.slug);
  }
  return slugs;
}

int? firstEmptyCell(List<BedSlot> slots) {
  for (final slot in slots) {
    if (slot.planting == null) return slot.index;
  }
  return null;
}

String sunLabel(List<Crop> crops) {
  if (crops.isEmpty) return 'Sun not set';
  final labels = crops.map(_shortSun).toSet();
  if (labels.length == 1) return labels.first;
  return 'Mixed sun';
}

String _shortSun(Crop crop) {
  final raw = crop.sun.toLowerCase();
  if (raw.startsWith('full sun')) return 'Full Sun';
  if (raw.startsWith('partial shade') || raw.startsWith('part shade')) return 'Part Shade';
  if (raw.startsWith('shade')) return 'Shade';
  final head = crop.sun.split(',').first.trim();
  return head.split(' ').where((word) => word.isNotEmpty).take(2).map((word) => '${word[0].toUpperCase()}${word.substring(1)}').join(' ');
}
