import 'package:flutter/foundation.dart';

import 'backend.dart';
import 'db/garden_db.dart';
import 'plants_catalog.dart';
import 'purchases.dart';
import 'referral.dart';

class GardenModel extends ChangeNotifier {
  GardenDb? _db;
  var loading = true;
  List<Bed> beds = [];
  List<Planting> plantings = [];
  List<Treatment> treatments = [];
  List<AppBanner> banners = [];
  bool? pro;
  String? invite;
  String? zone;
  String language = 'en';

  List<Planting> dueOn(DateTime day) {
    return plantings.where((p) => wateringDue(p.plantedOn, p.waterEveryDays, day, lastWatered: p.lastWatered)).toList();
  }

  int plantsIn(int bedId) => plantings.where((p) => p.bedId == bedId).length;

  List<Planting> plantsOf(int bedId) => plantings.where((p) => p.bedId == bedId).toList();

  Future<void> load() async {
    final db = await GardenDb.open();
    _db = db;
    if ((await db.beds()).isEmpty) {
      await _seed(db);
    }
    await refresh();
  }

  Future<void> _seed(GardenDb db) async {
    final back = await db.addBed('Back garden');
    final salad = await db.addBed('Salad row');
    for (final slug in ['tomato', 'basil', 'lettuce']) {
      final crop = cropBySlug(slug);
      await db.addPlanting(bedId: back.id, plantName: crop.name, waterEveryDays: crop.waterEveryDays);
    }
    for (final slug in ['carrot', 'spinach', 'onion']) {
      final crop = cropBySlug(slug);
      await db.addPlanting(bedId: salad.id, plantName: crop.name, waterEveryDays: crop.waterEveryDays);
    }
  }

  Future<void> refresh() async {
    final db = _db;
    if (db == null) return;
    final nextBeds = await db.beds();
    final nextPlantings = await db.plantingsAll();
    final nextTreatments = await db.treatments();
    final nextZone = await db.setting('usda_zone');
    final nextLanguage = await db.setting('language') ?? 'en';
    var nextPro = false;
    var nextBanners = <AppBanner>[];
    String? nextInvite;
    try {
      nextPro = await proActive();
    } catch (_) {}
    try {
      await syncPurchaseUser();
      await attachStoredReferral();
      nextPro = nextPro || await purchasesProActive();
    } catch (_) {}
    try {
      nextBanners = await liveAppBanners();
    } catch (_) {}
    try {
      nextInvite = await inviteCode();
    } catch (_) {}
    beds = nextBeds;
    plantings = nextPlantings;
    treatments = nextTreatments.where((item) => item.isActive).toList();
    zone = nextZone;
    language = nextLanguage;
    banners = nextBanners;
    pro = nextPro;
    invite = nextInvite;
    loading = false;
    notifyListeners();
  }

  Future<void> addBed(String name) async {
    await _db?.addBed(name);
    await refresh();
  }

  Future<void> renameBed(int id, String name) async {
    await _db?.renameBed(id, name);
    await refresh();
  }

  Future<void> deleteBed(int id) async {
    await _db?.deleteBed(id);
    await refresh();
  }

  Future<void> deletePlant(int id) async {
    await _db?.deletePlanting(id);
    await refresh();
  }

  Future<void> saveLanguage(String code) async {
    await _db?.setSetting('language', code);
    language = code;
    notifyListeners();
  }

  Future<void> saveZone(String value) async {
    await _db?.setSetting('usda_zone', value);
    zone = value;
    notifyListeners();
  }

  Future<void> addTreatment({required Crop crop, required String condition, required String remedy}) async {
    await _db?.addTreatment(plantName: crop.name, cropSlug: crop.slug, conditionName: condition, remedyName: remedy);
    await refresh();
  }

  Future<void> addPlant({required int bedId, required Crop crop, int? cellIndex}) async {
    await _db?.addPlanting(bedId: bedId, plantName: crop.name, waterEveryDays: crop.waterEveryDays, cellIndex: cellIndex);
    await refresh();
  }

  Future<void> markWatered(int id) async {
    await _db?.markWatered(id);
    await refresh();
  }
}
