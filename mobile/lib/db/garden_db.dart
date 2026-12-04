import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

class Bed {
  Bed({required this.id, required this.name});
  final int id;
  final String name;
}

class Planting {
  Planting({
    required this.id,
    required this.bedId,
    required this.plantName,
    required this.plantedOn,
    required this.waterEveryDays,
    this.lastWatered,
    this.cellIndex,
  });
  final int id;
  final int bedId;
  final String plantName;
  final DateTime plantedOn;
  final int waterEveryDays;
  final DateTime? lastWatered;
  final int? cellIndex;
}

DateTime _day(DateTime value) => DateTime(value.year, value.month, value.day);

/// True on the planting day and every `everyDays` days after that.
/// A plant watered today is done until the next interval.
bool wateringDue(DateTime plantedOn, int everyDays, DateTime now, {DateTime? lastWatered}) {
  final today = _day(now);
  if (lastWatered != null && !_day(lastWatered).isBefore(today)) return false;
  final days = today.difference(_day(plantedOn)).inDays;
  if (days < 0 || everyDays <= 0) return false;
  return days % everyDays == 0;
}

class Treatment {
  Treatment({
    required this.id,
    required this.plantName,
    required this.cropSlug,
    required this.conditionName,
    required this.remedyName,
    required this.startedOn,
    required this.durationDays,
  });
  final int id;
  final String plantName;
  final String cropSlug;
  final String conditionName;
  final String remedyName;
  final DateTime startedOn;
  final int durationDays;

  int dayNumber(DateTime now) {
    final start = DateTime(startedOn.year, startedOn.month, startedOn.day);
    final today = DateTime(now.year, now.month, now.day);
    return today.difference(start).inDays + 1;
  }

  bool get isActive => dayNumber(DateTime.now()) <= durationDays && dayNumber(DateTime.now()) >= 1;

  /// Odd days in a 7-day course are spray days: day 1, 3, 5, 7.
  bool sprayDue(DateTime now) {
    final day = dayNumber(now);
    return day >= 1 && day <= durationDays && day.isOdd;
  }

  int applicationNumber(DateTime now) => (dayNumber(now) + 1) ~/ 2;
}

class GardenDb {
  GardenDb(this._db);
  final Database _db;

  static Future<GardenDb> open() async {
    final db = await openDatabase(
      join(await getDatabasesPath(), 'cropplot.db'),
      version: 5,
      onConfigure: (db) => db.execute('PRAGMA foreign_keys = ON'),
      onCreate: (db, version) async {
        await db.execute('''
          create table beds (
            id integer primary key autoincrement,
            name text not null,
            created_at integer not null
          )
        ''');
        await db.execute('''
          create table plantings (
            id integer primary key autoincrement,
            bed_id integer not null references beds(id) on delete cascade,
            plant_name text not null,
            planted_on integer not null,
            water_every_days integer not null default 3,
            last_watered integer,
            cell_index integer
          )
        ''');
        await db.execute('create table settings (key text primary key, value text not null)');
        await _treatments(db);
      },
      onUpgrade: (db, oldVersion, newVersion) async {
        if (oldVersion < 2) {
          await db.execute('alter table plantings add column last_watered integer');
        }
        if (oldVersion < 3) {
          await db.execute('create table if not exists settings (key text primary key, value text not null)');
        }
        if (oldVersion < 4) await _treatments(db);
        if (oldVersion < 5) {
          await db.execute('alter table plantings add column cell_index integer');
        }
      },
    );
    return GardenDb(db);
  }

  Future<List<Bed>> beds() async {
    final rows = await _db.query('beds', orderBy: 'created_at desc');
    return rows.map((row) => Bed(id: row['id'] as int, name: row['name'] as String)).toList();
  }

  Future<Bed> addBed(String name) async {
    final id = await _db.insert('beds', {'name': name, 'created_at': DateTime.now().millisecondsSinceEpoch});
    return Bed(id: id, name: name);
  }

  Future<void> renameBed(int id, String name) async {
    await _db.update('beds', {'name': name}, where: 'id = ?', whereArgs: [id]);
  }

  Future<void> deleteBed(int id) async {
    await _db.delete('plantings', where: 'bed_id = ?', whereArgs: [id]);
    await _db.delete('beds', where: 'id = ?', whereArgs: [id]);
  }

  Future<void> deletePlanting(int id) async {
    await _db.delete('plantings', where: 'id = ?', whereArgs: [id]);
  }

  Future<List<Planting>> plantings(int bedId) async {
    final rows = await _db.query('plantings', where: 'bed_id = ?', whereArgs: [bedId], orderBy: 'planted_on desc');
    return rows.map(_planting).toList();
  }

  Future<List<Planting>> plantingsAll() async {
    final rows = await _db.query('plantings', orderBy: 'planted_on desc');
    return rows.map(_planting).toList();
  }

  Future<List<Planting>> dueToday() async {
    final now = DateTime.now();
    return (await plantingsAll()).where((p) => wateringDue(p.plantedOn, p.waterEveryDays, now, lastWatered: p.lastWatered)).toList();
  }

  Future<void> markWatered(int id) async {
    await _db.update('plantings', {'last_watered': DateTime.now().millisecondsSinceEpoch}, where: 'id = ?', whereArgs: [id]);
  }

  Future<String?> setting(String key) async {
    final rows = await _db.query('settings', where: 'key = ?', whereArgs: [key], limit: 1);
    if (rows.isEmpty) return null;
    return rows.first['value'] as String?;
  }

  Future<void> setSetting(String key, String value) async {
    await _db.insert('settings', {'key': key, 'value': value}, conflictAlgorithm: ConflictAlgorithm.replace);
  }

  static Future<void> _treatments(Database db) {
    return db.execute('''
      create table if not exists treatments (
        id integer primary key autoincrement,
        plant_name text not null,
        crop_slug text not null,
        condition_name text not null,
        remedy_name text not null,
        started_on integer not null,
        duration_days integer not null
      )
    ''');
  }

  Future<List<Treatment>> treatments() async {
    final rows = await _db.query('treatments', orderBy: 'started_on desc');
    return rows.map(_treatment).toList();
  }

  Future<void> addTreatment({
    required String plantName,
    required String cropSlug,
    required String conditionName,
    required String remedyName,
    int durationDays = 7,
  }) async {
    final existing = await treatments();
    final now = DateTime.now();
    final open = existing.where((item) => item.cropSlug == cropSlug && item.conditionName == conditionName && item.dayNumber(now) <= item.durationDays);
    if (open.isNotEmpty) return;
    await _db.insert('treatments', {
      'plant_name': plantName,
      'crop_slug': cropSlug,
      'condition_name': conditionName,
      'remedy_name': remedyName,
      'started_on': now.millisecondsSinceEpoch,
      'duration_days': durationDays,
    });
  }

  Treatment _treatment(Map<String, Object?> row) {
    return Treatment(
      id: row['id'] as int,
      plantName: row['plant_name'] as String,
      cropSlug: row['crop_slug'] as String,
      conditionName: row['condition_name'] as String,
      remedyName: row['remedy_name'] as String,
      startedOn: DateTime.fromMillisecondsSinceEpoch(row['started_on'] as int),
      durationDays: row['duration_days'] as int,
    );
  }

  Future<void> addPlanting({required int bedId, required String plantName, required int waterEveryDays, int? cellIndex}) async {
    await _db.insert('plantings', {
      'bed_id': bedId,
      'plant_name': plantName,
      'planted_on': DateTime.now().millisecondsSinceEpoch,
      'water_every_days': waterEveryDays,
      'cell_index': ?cellIndex,
    });
  }

  Planting _planting(Map<String, Object?> row) {
    return Planting(
      id: row['id'] as int,
      bedId: row['bed_id'] as int,
      plantName: row['plant_name'] as String,
      plantedOn: DateTime.fromMillisecondsSinceEpoch(row['planted_on'] as int),
      waterEveryDays: row['water_every_days'] as int,
      lastWatered: row['last_watered'] == null ? null : DateTime.fromMillisecondsSinceEpoch(row['last_watered'] as int),
      cellIndex: row['cell_index'] as int?,
    );
  }
}
