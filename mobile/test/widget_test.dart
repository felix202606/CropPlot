import 'package:cropplot_app/db/garden_db.dart';
import 'package:cropplot_app/plants_catalog.dart';
import 'package:cropplot_app/sow.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('watering is due on the planting day and every interval after', () {
    final planted = DateTime(2026, 11, 12);
    expect(wateringDue(planted, 3, DateTime(2026, 11, 12)), isTrue);
    expect(wateringDue(planted, 3, DateTime(2026, 11, 13)), isFalse);
    expect(wateringDue(planted, 3, DateTime(2026, 11, 15)), isTrue);
    expect(wateringDue(planted, 3, DateTime(2026, 11, 11)), isFalse);
    expect(wateringDue(planted, 3, DateTime(2026, 11, 15), lastWatered: DateTime(2026, 11, 15)), isFalse);
  });

  test('November is a warm month south of the equator and a cool month north of it', () {
    expect(warmSeason(11, -41), isTrue);
    expect(easyCropSlugs(11, -41).first, 'tomato');
    expect(warmSeason(11, 40), isFalse);
    expect(easyCropSlugs(11, 40).first, 'radish');
  });

  test('a warm crop gets a sowing window from the saved zone', () {
    final tomato = cropBySlug('tomato');
    expect(sowAdvice(tomato, null), contains('Save a US hardiness zone'));
    expect(sowAdvice(tomato, '6b'), contains('April 15'));
    expect(sowAdvice(tomato, '6b'), contains('zone average'));
  });

  test('a bed warns when the new plant is on the avoid list', () {
    final tomato = cropBySlug('tomato');
    expect(bedConflicts(tomato, ['Basil']), isEmpty);
    expect(bedConflicts(tomato, ['Potato']).single.name, 'Potato');
  });
}
