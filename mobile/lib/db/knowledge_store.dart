import '../plants_catalog.dart';

/// In-memory encyclopedia. Pages look up crops by planted name or alias.
class KnowledgeStore {
  static List<Crop> library = List<Crop>.of(crops);

  static Future<void> open() async {
    library = List<Crop>.of(crops);
  }

  static Crop? byName(String name) {
    final needle = name.trim().toLowerCase();
    if (needle.isEmpty) return null;
    for (final crop in library) {
      if (crop.name.toLowerCase() == needle) return crop;
      if (crop.slug.toLowerCase() == needle) return crop;
      if (crop.aliases.any((alias) => alias.toLowerCase() == needle)) return crop;
    }
    return null;
  }
}
