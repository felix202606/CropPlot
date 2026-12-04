// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'crop_record.dart';

// **************************************************************************
// IsarCollectionGenerator
// **************************************************************************

// coverage:ignore-file
// ignore_for_file: duplicate_ignore, non_constant_identifier_names, constant_identifier_names, invalid_use_of_protected_member, unnecessary_cast, prefer_const_constructors, lines_longer_than_80_chars, require_trailing_commas, inference_failure_on_function_invocation, unnecessary_parenthesis, unnecessary_raw_strings, unnecessary_null_checks, join_return_with_assignment, prefer_final_locals, avoid_js_rounded_ints, avoid_positional_boolean_parameters, always_specify_types, experimental_member_use

extension GetCropRecordCollection on Isar {
  IsarCollection<CropRecord> get cropRecords => this.collection();
}

const CropRecordSchema = CollectionSchema(
  name: r'CropRecord',
  id: -7696096908813754370,
  properties: {
    r'aliases': PropertySchema(
      id: 0,
      name: r'aliases',
      type: IsarType.stringList,
    ),
    r'avoidLines': PropertySchema(
      id: 1,
      name: r'avoidLines',
      type: IsarType.stringList,
    ),
    r'conditionLines': PropertySchema(
      id: 2,
      name: r'conditionLines',
      type: IsarType.stringList,
    ),
    r'emoji': PropertySchema(id: 3, name: r'emoji', type: IsarType.string),
    r'germination': PropertySchema(
      id: 4,
      name: r'germination',
      type: IsarType.string,
    ),
    r'goodLines': PropertySchema(
      id: 5,
      name: r'goodLines',
      type: IsarType.stringList,
    ),
    r'harvest': PropertySchema(id: 6, name: r'harvest', type: IsarType.string),
    r'intro': PropertySchema(id: 7, name: r'intro', type: IsarType.string),
    r'name': PropertySchema(id: 8, name: r'name', type: IsarType.string),
    r'nameZh': PropertySchema(id: 9, name: r'nameZh', type: IsarType.string),
    r'season': PropertySchema(id: 10, name: r'season', type: IsarType.string),
    r'slug': PropertySchema(id: 11, name: r'slug', type: IsarType.string),
    r'spacing': PropertySchema(id: 12, name: r'spacing', type: IsarType.string),
    r'sun': PropertySchema(id: 13, name: r'sun', type: IsarType.string),
    r'timing': PropertySchema(id: 14, name: r'timing', type: IsarType.string),
    r'warning': PropertySchema(id: 15, name: r'warning', type: IsarType.string),
    r'water': PropertySchema(id: 16, name: r'water', type: IsarType.string),
    r'waterEveryDays': PropertySchema(
      id: 17,
      name: r'waterEveryDays',
      type: IsarType.long,
    ),
  },

  estimateSize: _cropRecordEstimateSize,
  serialize: _cropRecordSerialize,
  deserialize: _cropRecordDeserialize,
  deserializeProp: _cropRecordDeserializeProp,
  idName: r'id',
  indexes: {
    r'slug': IndexSchema(
      id: 6169444064746062836,
      name: r'slug',
      unique: true,
      replace: true,
      properties: [
        IndexPropertySchema(
          name: r'slug',
          type: IndexType.hash,
          caseSensitive: true,
        ),
      ],
    ),
    r'name': IndexSchema(
      id: 879695947855722453,
      name: r'name',
      unique: false,
      replace: false,
      properties: [
        IndexPropertySchema(
          name: r'name',
          type: IndexType.hash,
          caseSensitive: true,
        ),
      ],
    ),
  },
  links: {},
  embeddedSchemas: {},

  getId: _cropRecordGetId,
  getLinks: _cropRecordGetLinks,
  attach: _cropRecordAttach,
  version: '3.4.1',
);

int _cropRecordEstimateSize(
  CropRecord object,
  List<int> offsets,
  Map<Type, List<int>> allOffsets,
) {
  var bytesCount = offsets.last;
  bytesCount += 3 + object.aliases.length * 3;
  {
    for (var i = 0; i < object.aliases.length; i++) {
      final value = object.aliases[i];
      bytesCount += value.length * 3;
    }
  }
  bytesCount += 3 + object.avoidLines.length * 3;
  {
    for (var i = 0; i < object.avoidLines.length; i++) {
      final value = object.avoidLines[i];
      bytesCount += value.length * 3;
    }
  }
  bytesCount += 3 + object.conditionLines.length * 3;
  {
    for (var i = 0; i < object.conditionLines.length; i++) {
      final value = object.conditionLines[i];
      bytesCount += value.length * 3;
    }
  }
  bytesCount += 3 + object.emoji.length * 3;
  bytesCount += 3 + object.germination.length * 3;
  bytesCount += 3 + object.goodLines.length * 3;
  {
    for (var i = 0; i < object.goodLines.length; i++) {
      final value = object.goodLines[i];
      bytesCount += value.length * 3;
    }
  }
  bytesCount += 3 + object.harvest.length * 3;
  bytesCount += 3 + object.intro.length * 3;
  bytesCount += 3 + object.name.length * 3;
  bytesCount += 3 + object.nameZh.length * 3;
  bytesCount += 3 + object.season.length * 3;
  bytesCount += 3 + object.slug.length * 3;
  bytesCount += 3 + object.spacing.length * 3;
  bytesCount += 3 + object.sun.length * 3;
  bytesCount += 3 + object.timing.length * 3;
  {
    final value = object.warning;
    if (value != null) {
      bytesCount += 3 + value.length * 3;
    }
  }
  bytesCount += 3 + object.water.length * 3;
  return bytesCount;
}

void _cropRecordSerialize(
  CropRecord object,
  IsarWriter writer,
  List<int> offsets,
  Map<Type, List<int>> allOffsets,
) {
  writer.writeStringList(offsets[0], object.aliases);
  writer.writeStringList(offsets[1], object.avoidLines);
  writer.writeStringList(offsets[2], object.conditionLines);
  writer.writeString(offsets[3], object.emoji);
  writer.writeString(offsets[4], object.germination);
  writer.writeStringList(offsets[5], object.goodLines);
  writer.writeString(offsets[6], object.harvest);
  writer.writeString(offsets[7], object.intro);
  writer.writeString(offsets[8], object.name);
  writer.writeString(offsets[9], object.nameZh);
  writer.writeString(offsets[10], object.season);
  writer.writeString(offsets[11], object.slug);
  writer.writeString(offsets[12], object.spacing);
  writer.writeString(offsets[13], object.sun);
  writer.writeString(offsets[14], object.timing);
  writer.writeString(offsets[15], object.warning);
  writer.writeString(offsets[16], object.water);
  writer.writeLong(offsets[17], object.waterEveryDays);
}

CropRecord _cropRecordDeserialize(
  Id id,
  IsarReader reader,
  List<int> offsets,
  Map<Type, List<int>> allOffsets,
) {
  final object = CropRecord();
  object.aliases = reader.readStringList(offsets[0]) ?? [];
  object.avoidLines = reader.readStringList(offsets[1]) ?? [];
  object.conditionLines = reader.readStringList(offsets[2]) ?? [];
  object.emoji = reader.readString(offsets[3]);
  object.germination = reader.readString(offsets[4]);
  object.goodLines = reader.readStringList(offsets[5]) ?? [];
  object.harvest = reader.readString(offsets[6]);
  object.id = id;
  object.intro = reader.readString(offsets[7]);
  object.name = reader.readString(offsets[8]);
  object.nameZh = reader.readString(offsets[9]);
  object.season = reader.readString(offsets[10]);
  object.slug = reader.readString(offsets[11]);
  object.spacing = reader.readString(offsets[12]);
  object.sun = reader.readString(offsets[13]);
  object.timing = reader.readString(offsets[14]);
  object.warning = reader.readStringOrNull(offsets[15]);
  object.water = reader.readString(offsets[16]);
  object.waterEveryDays = reader.readLong(offsets[17]);
  return object;
}

P _cropRecordDeserializeProp<P>(
  IsarReader reader,
  int propertyId,
  int offset,
  Map<Type, List<int>> allOffsets,
) {
  switch (propertyId) {
    case 0:
      return (reader.readStringList(offset) ?? []) as P;
    case 1:
      return (reader.readStringList(offset) ?? []) as P;
    case 2:
      return (reader.readStringList(offset) ?? []) as P;
    case 3:
      return (reader.readString(offset)) as P;
    case 4:
      return (reader.readString(offset)) as P;
    case 5:
      return (reader.readStringList(offset) ?? []) as P;
    case 6:
      return (reader.readString(offset)) as P;
    case 7:
      return (reader.readString(offset)) as P;
    case 8:
      return (reader.readString(offset)) as P;
    case 9:
      return (reader.readString(offset)) as P;
    case 10:
      return (reader.readString(offset)) as P;
    case 11:
      return (reader.readString(offset)) as P;
    case 12:
      return (reader.readString(offset)) as P;
    case 13:
      return (reader.readString(offset)) as P;
    case 14:
      return (reader.readString(offset)) as P;
    case 15:
      return (reader.readStringOrNull(offset)) as P;
    case 16:
      return (reader.readString(offset)) as P;
    case 17:
      return (reader.readLong(offset)) as P;
    default:
      throw IsarError('Unknown property with id $propertyId');
  }
}

Id _cropRecordGetId(CropRecord object) {
  return object.id;
}

List<IsarLinkBase<dynamic>> _cropRecordGetLinks(CropRecord object) {
  return [];
}

void _cropRecordAttach(IsarCollection<dynamic> col, Id id, CropRecord object) {
  object.id = id;
}

extension CropRecordByIndex on IsarCollection<CropRecord> {
  Future<CropRecord?> getBySlug(String slug) {
    return getByIndex(r'slug', [slug]);
  }

  CropRecord? getBySlugSync(String slug) {
    return getByIndexSync(r'slug', [slug]);
  }

  Future<bool> deleteBySlug(String slug) {
    return deleteByIndex(r'slug', [slug]);
  }

  bool deleteBySlugSync(String slug) {
    return deleteByIndexSync(r'slug', [slug]);
  }

  Future<List<CropRecord?>> getAllBySlug(List<String> slugValues) {
    final values = slugValues.map((e) => [e]).toList();
    return getAllByIndex(r'slug', values);
  }

  List<CropRecord?> getAllBySlugSync(List<String> slugValues) {
    final values = slugValues.map((e) => [e]).toList();
    return getAllByIndexSync(r'slug', values);
  }

  Future<int> deleteAllBySlug(List<String> slugValues) {
    final values = slugValues.map((e) => [e]).toList();
    return deleteAllByIndex(r'slug', values);
  }

  int deleteAllBySlugSync(List<String> slugValues) {
    final values = slugValues.map((e) => [e]).toList();
    return deleteAllByIndexSync(r'slug', values);
  }

  Future<Id> putBySlug(CropRecord object) {
    return putByIndex(r'slug', object);
  }

  Id putBySlugSync(CropRecord object, {bool saveLinks = true}) {
    return putByIndexSync(r'slug', object, saveLinks: saveLinks);
  }

  Future<List<Id>> putAllBySlug(List<CropRecord> objects) {
    return putAllByIndex(r'slug', objects);
  }

  List<Id> putAllBySlugSync(List<CropRecord> objects, {bool saveLinks = true}) {
    return putAllByIndexSync(r'slug', objects, saveLinks: saveLinks);
  }
}

extension CropRecordQueryWhereSort
    on QueryBuilder<CropRecord, CropRecord, QWhere> {
  QueryBuilder<CropRecord, CropRecord, QAfterWhere> anyId() {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(const IdWhereClause.any());
    });
  }
}

extension CropRecordQueryWhere
    on QueryBuilder<CropRecord, CropRecord, QWhereClause> {
  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> idEqualTo(Id id) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(IdWhereClause.between(lower: id, upper: id));
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> idNotEqualTo(Id id) {
    return QueryBuilder.apply(this, (query) {
      if (query.whereSort == Sort.asc) {
        return query
            .addWhereClause(
              IdWhereClause.lessThan(upper: id, includeUpper: false),
            )
            .addWhereClause(
              IdWhereClause.greaterThan(lower: id, includeLower: false),
            );
      } else {
        return query
            .addWhereClause(
              IdWhereClause.greaterThan(lower: id, includeLower: false),
            )
            .addWhereClause(
              IdWhereClause.lessThan(upper: id, includeUpper: false),
            );
      }
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> idGreaterThan(
    Id id, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IdWhereClause.greaterThan(lower: id, includeLower: include),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> idLessThan(
    Id id, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IdWhereClause.lessThan(upper: id, includeUpper: include),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> idBetween(
    Id lowerId,
    Id upperId, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IdWhereClause.between(
          lower: lowerId,
          includeLower: includeLower,
          upper: upperId,
          includeUpper: includeUpper,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> slugEqualTo(
    String slug,
  ) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IndexWhereClause.equalTo(indexName: r'slug', value: [slug]),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> slugNotEqualTo(
    String slug,
  ) {
    return QueryBuilder.apply(this, (query) {
      if (query.whereSort == Sort.asc) {
        return query
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'slug',
                lower: [],
                upper: [slug],
                includeUpper: false,
              ),
            )
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'slug',
                lower: [slug],
                includeLower: false,
                upper: [],
              ),
            );
      } else {
        return query
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'slug',
                lower: [slug],
                includeLower: false,
                upper: [],
              ),
            )
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'slug',
                lower: [],
                upper: [slug],
                includeUpper: false,
              ),
            );
      }
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> nameEqualTo(
    String name,
  ) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IndexWhereClause.equalTo(indexName: r'name', value: [name]),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterWhereClause> nameNotEqualTo(
    String name,
  ) {
    return QueryBuilder.apply(this, (query) {
      if (query.whereSort == Sort.asc) {
        return query
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'name',
                lower: [],
                upper: [name],
                includeUpper: false,
              ),
            )
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'name',
                lower: [name],
                includeLower: false,
                upper: [],
              ),
            );
      } else {
        return query
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'name',
                lower: [name],
                includeLower: false,
                upper: [],
              ),
            )
            .addWhereClause(
              IndexWhereClause.between(
                indexName: r'name',
                lower: [],
                upper: [name],
                includeUpper: false,
              ),
            );
      }
    });
  }
}

extension CropRecordQueryFilter
    on QueryBuilder<CropRecord, CropRecord, QFilterCondition> {
  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementEqualTo(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'aliases',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'aliases',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'aliases',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'aliases',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementStartsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'aliases',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementEndsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'aliases',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementContains(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'aliases',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementMatches(String pattern, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'aliases',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'aliases', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesElementIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'aliases', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesLengthEqualTo(int length) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'aliases', length, true, length, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> aliasesIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'aliases', 0, true, 0, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'aliases', 0, false, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesLengthLessThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'aliases', 0, true, length, include);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesLengthGreaterThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'aliases', length, include, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  aliasesLengthBetween(
    int lower,
    int upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(
        r'aliases',
        lower,
        includeLower,
        upper,
        includeUpper,
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementEqualTo(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'avoidLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'avoidLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'avoidLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'avoidLines',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementStartsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'avoidLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementEndsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'avoidLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementContains(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'avoidLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementMatches(String pattern, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'avoidLines',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'avoidLines', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesElementIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'avoidLines', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesLengthEqualTo(int length) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'avoidLines', length, true, length, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'avoidLines', 0, true, 0, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'avoidLines', 0, false, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesLengthLessThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'avoidLines', 0, true, length, include);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesLengthGreaterThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'avoidLines', length, include, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  avoidLinesLengthBetween(
    int lower,
    int upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(
        r'avoidLines',
        lower,
        includeLower,
        upper,
        includeUpper,
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementEqualTo(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'conditionLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'conditionLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'conditionLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'conditionLines',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementStartsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'conditionLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementEndsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'conditionLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementContains(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'conditionLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementMatches(String pattern, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'conditionLines',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'conditionLines', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesElementIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'conditionLines', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesLengthEqualTo(int length) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'conditionLines', length, true, length, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'conditionLines', 0, true, 0, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'conditionLines', 0, false, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesLengthLessThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'conditionLines', 0, true, length, include);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesLengthGreaterThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'conditionLines', length, include, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  conditionLinesLengthBetween(
    int lower,
    int upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(
        r'conditionLines',
        lower,
        includeLower,
        upper,
        includeUpper,
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'emoji',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'emoji',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'emoji',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'emoji',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'emoji',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'emoji',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'emoji',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'emoji',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> emojiIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'emoji', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  emojiIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'emoji', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationEqualTo(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'germination',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'germination',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'germination',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'germination',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationStartsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'germination',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationEndsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'germination',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationContains(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'germination',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationMatches(String pattern, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'germination',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'germination', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  germinationIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'germination', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementEqualTo(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'goodLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'goodLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'goodLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'goodLines',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementStartsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'goodLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementEndsWith(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'goodLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementContains(String value, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'goodLines',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementMatches(String pattern, {bool caseSensitive = true}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'goodLines',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'goodLines', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesElementIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'goodLines', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesLengthEqualTo(int length) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'goodLines', length, true, length, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'goodLines', 0, true, 0, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'goodLines', 0, false, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesLengthLessThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'goodLines', 0, true, length, include);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesLengthGreaterThan(int length, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(r'goodLines', length, include, 999999, true);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  goodLinesLengthBetween(
    int lower,
    int upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.listLength(
        r'goodLines',
        lower,
        includeLower,
        upper,
        includeUpper,
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'harvest',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  harvestGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'harvest',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'harvest',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'harvest',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'harvest',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'harvest',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'harvest',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'harvest',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> harvestIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'harvest', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  harvestIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'harvest', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> idEqualTo(
    Id value,
  ) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'id', value: value),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> idGreaterThan(
    Id value, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'id',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> idLessThan(
    Id value, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'id',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> idBetween(
    Id lower,
    Id upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'id',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'intro',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'intro',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'intro',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'intro',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'intro',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'intro',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'intro',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'intro',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> introIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'intro', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  introIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'intro', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'name',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'name',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'name',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'name',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'name',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'name',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'name',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'name',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'name', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'name', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'nameZh',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'nameZh',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'nameZh',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'nameZh',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'nameZh',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'nameZh',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'nameZh',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'nameZh',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> nameZhIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'nameZh', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  nameZhIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'nameZh', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'season',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'season',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'season',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'season',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'season',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'season',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'season',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'season',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> seasonIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'season', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  seasonIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'season', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'slug',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'slug',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'slug',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'slug',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'slug',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'slug',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'slug',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'slug',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'slug', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> slugIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'slug', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'spacing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  spacingGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'spacing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'spacing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'spacing',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'spacing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'spacing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'spacing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'spacing',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> spacingIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'spacing', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  spacingIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'spacing', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'sun',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'sun',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'sun',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'sun',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'sun',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'sun',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'sun',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'sun',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'sun', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> sunIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'sun', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'timing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'timing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'timing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'timing',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'timing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'timing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'timing',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'timing',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> timingIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'timing', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  timingIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'timing', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningIsNull() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        const FilterCondition.isNull(property: r'warning'),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  warningIsNotNull() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        const FilterCondition.isNotNull(property: r'warning'),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningEqualTo(
    String? value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'warning',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  warningGreaterThan(
    String? value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'warning',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningLessThan(
    String? value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'warning',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningBetween(
    String? lower,
    String? upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'warning',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'warning',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'warning',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'warning',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'warning',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> warningIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'warning', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  warningIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'warning', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterEqualTo(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(
          property: r'water',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterGreaterThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'water',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterLessThan(
    String value, {
    bool include = false,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'water',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterBetween(
    String lower,
    String upper, {
    bool includeLower = true,
    bool includeUpper = true,
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'water',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterStartsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.startsWith(
          property: r'water',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterEndsWith(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.endsWith(
          property: r'water',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterContains(
    String value, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.contains(
          property: r'water',
          value: value,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterMatches(
    String pattern, {
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.matches(
          property: r'water',
          wildcard: pattern,
          caseSensitive: caseSensitive,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition> waterIsEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'water', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  waterIsNotEmpty() {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(property: r'water', value: ''),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  waterEveryDaysEqualTo(int value) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'waterEveryDays', value: value),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  waterEveryDaysGreaterThan(int value, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'waterEveryDays',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  waterEveryDaysLessThan(int value, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'waterEveryDays',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterFilterCondition>
  waterEveryDaysBetween(
    int lower,
    int upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'waterEveryDays',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
        ),
      );
    });
  }
}

extension CropRecordQueryObject
    on QueryBuilder<CropRecord, CropRecord, QFilterCondition> {}

extension CropRecordQueryLinks
    on QueryBuilder<CropRecord, CropRecord, QFilterCondition> {}

extension CropRecordQuerySortBy
    on QueryBuilder<CropRecord, CropRecord, QSortBy> {
  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByEmoji() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'emoji', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByEmojiDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'emoji', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByGermination() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'germination', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByGerminationDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'germination', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByHarvest() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'harvest', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByHarvestDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'harvest', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByIntro() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'intro', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByIntroDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'intro', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByName() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'name', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByNameDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'name', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByNameZh() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'nameZh', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByNameZhDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'nameZh', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySeason() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'season', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySeasonDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'season', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySlug() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'slug', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySlugDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'slug', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySpacing() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'spacing', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySpacingDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'spacing', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySun() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'sun', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortBySunDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'sun', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByTiming() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'timing', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByTimingDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'timing', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByWarning() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'warning', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByWarningDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'warning', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByWater() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'water', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByWaterDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'water', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> sortByWaterEveryDays() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'waterEveryDays', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy>
  sortByWaterEveryDaysDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'waterEveryDays', Sort.desc);
    });
  }
}

extension CropRecordQuerySortThenBy
    on QueryBuilder<CropRecord, CropRecord, QSortThenBy> {
  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByEmoji() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'emoji', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByEmojiDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'emoji', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByGermination() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'germination', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByGerminationDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'germination', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByHarvest() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'harvest', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByHarvestDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'harvest', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenById() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'id', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByIdDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'id', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByIntro() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'intro', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByIntroDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'intro', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByName() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'name', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByNameDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'name', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByNameZh() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'nameZh', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByNameZhDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'nameZh', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySeason() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'season', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySeasonDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'season', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySlug() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'slug', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySlugDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'slug', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySpacing() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'spacing', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySpacingDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'spacing', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySun() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'sun', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenBySunDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'sun', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByTiming() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'timing', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByTimingDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'timing', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByWarning() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'warning', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByWarningDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'warning', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByWater() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'water', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByWaterDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'water', Sort.desc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy> thenByWaterEveryDays() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'waterEveryDays', Sort.asc);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QAfterSortBy>
  thenByWaterEveryDaysDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'waterEveryDays', Sort.desc);
    });
  }
}

extension CropRecordQueryWhereDistinct
    on QueryBuilder<CropRecord, CropRecord, QDistinct> {
  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByAliases() {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'aliases');
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByAvoidLines() {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'avoidLines');
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByConditionLines() {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'conditionLines');
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByEmoji({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'emoji', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByGermination({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'germination', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByGoodLines() {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'goodLines');
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByHarvest({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'harvest', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByIntro({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'intro', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByName({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'name', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByNameZh({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'nameZh', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctBySeason({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'season', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctBySlug({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'slug', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctBySpacing({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'spacing', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctBySun({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'sun', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByTiming({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'timing', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByWarning({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'warning', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByWater({
    bool caseSensitive = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'water', caseSensitive: caseSensitive);
    });
  }

  QueryBuilder<CropRecord, CropRecord, QDistinct> distinctByWaterEveryDays() {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'waterEveryDays');
    });
  }
}

extension CropRecordQueryProperty
    on QueryBuilder<CropRecord, CropRecord, QQueryProperty> {
  QueryBuilder<CropRecord, int, QQueryOperations> idProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'id');
    });
  }

  QueryBuilder<CropRecord, List<String>, QQueryOperations> aliasesProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'aliases');
    });
  }

  QueryBuilder<CropRecord, List<String>, QQueryOperations>
  avoidLinesProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'avoidLines');
    });
  }

  QueryBuilder<CropRecord, List<String>, QQueryOperations>
  conditionLinesProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'conditionLines');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> emojiProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'emoji');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> germinationProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'germination');
    });
  }

  QueryBuilder<CropRecord, List<String>, QQueryOperations> goodLinesProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'goodLines');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> harvestProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'harvest');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> introProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'intro');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> nameProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'name');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> nameZhProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'nameZh');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> seasonProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'season');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> slugProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'slug');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> spacingProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'spacing');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> sunProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'sun');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> timingProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'timing');
    });
  }

  QueryBuilder<CropRecord, String?, QQueryOperations> warningProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'warning');
    });
  }

  QueryBuilder<CropRecord, String, QQueryOperations> waterProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'water');
    });
  }

  QueryBuilder<CropRecord, int, QQueryOperations> waterEveryDaysProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'waterEveryDays');
    });
  }
}

// coverage:ignore-file
// ignore_for_file: duplicate_ignore, non_constant_identifier_names, constant_identifier_names, invalid_use_of_protected_member, unnecessary_cast, prefer_const_constructors, lines_longer_than_80_chars, require_trailing_commas, inference_failure_on_function_invocation, unnecessary_parenthesis, unnecessary_raw_strings, unnecessary_null_checks, join_return_with_assignment, prefer_final_locals, avoid_js_rounded_ints, avoid_positional_boolean_parameters, always_specify_types, experimental_member_use

extension GetKnowledgeMetaCollection on Isar {
  IsarCollection<KnowledgeMeta> get knowledgeMetas => this.collection();
}

const KnowledgeMetaSchema = CollectionSchema(
  name: r'KnowledgeMeta',
  id: -6899825243060390949,
  properties: {
    r'version': PropertySchema(id: 0, name: r'version', type: IsarType.long),
  },

  estimateSize: _knowledgeMetaEstimateSize,
  serialize: _knowledgeMetaSerialize,
  deserialize: _knowledgeMetaDeserialize,
  deserializeProp: _knowledgeMetaDeserializeProp,
  idName: r'id',
  indexes: {},
  links: {},
  embeddedSchemas: {},

  getId: _knowledgeMetaGetId,
  getLinks: _knowledgeMetaGetLinks,
  attach: _knowledgeMetaAttach,
  version: '3.4.1',
);

int _knowledgeMetaEstimateSize(
  KnowledgeMeta object,
  List<int> offsets,
  Map<Type, List<int>> allOffsets,
) {
  var bytesCount = offsets.last;
  return bytesCount;
}

void _knowledgeMetaSerialize(
  KnowledgeMeta object,
  IsarWriter writer,
  List<int> offsets,
  Map<Type, List<int>> allOffsets,
) {
  writer.writeLong(offsets[0], object.version);
}

KnowledgeMeta _knowledgeMetaDeserialize(
  Id id,
  IsarReader reader,
  List<int> offsets,
  Map<Type, List<int>> allOffsets,
) {
  final object = KnowledgeMeta();
  object.id = id;
  object.version = reader.readLong(offsets[0]);
  return object;
}

P _knowledgeMetaDeserializeProp<P>(
  IsarReader reader,
  int propertyId,
  int offset,
  Map<Type, List<int>> allOffsets,
) {
  switch (propertyId) {
    case 0:
      return (reader.readLong(offset)) as P;
    default:
      throw IsarError('Unknown property with id $propertyId');
  }
}

Id _knowledgeMetaGetId(KnowledgeMeta object) {
  return object.id;
}

List<IsarLinkBase<dynamic>> _knowledgeMetaGetLinks(KnowledgeMeta object) {
  return [];
}

void _knowledgeMetaAttach(
  IsarCollection<dynamic> col,
  Id id,
  KnowledgeMeta object,
) {
  object.id = id;
}

extension KnowledgeMetaQueryWhereSort
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QWhere> {
  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterWhere> anyId() {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(const IdWhereClause.any());
    });
  }
}

extension KnowledgeMetaQueryWhere
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QWhereClause> {
  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterWhereClause> idEqualTo(
    Id id,
  ) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(IdWhereClause.between(lower: id, upper: id));
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterWhereClause> idNotEqualTo(
    Id id,
  ) {
    return QueryBuilder.apply(this, (query) {
      if (query.whereSort == Sort.asc) {
        return query
            .addWhereClause(
              IdWhereClause.lessThan(upper: id, includeUpper: false),
            )
            .addWhereClause(
              IdWhereClause.greaterThan(lower: id, includeLower: false),
            );
      } else {
        return query
            .addWhereClause(
              IdWhereClause.greaterThan(lower: id, includeLower: false),
            )
            .addWhereClause(
              IdWhereClause.lessThan(upper: id, includeUpper: false),
            );
      }
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterWhereClause> idGreaterThan(
    Id id, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IdWhereClause.greaterThan(lower: id, includeLower: include),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterWhereClause> idLessThan(
    Id id, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IdWhereClause.lessThan(upper: id, includeUpper: include),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterWhereClause> idBetween(
    Id lowerId,
    Id upperId, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addWhereClause(
        IdWhereClause.between(
          lower: lowerId,
          includeLower: includeLower,
          upper: upperId,
          includeUpper: includeUpper,
        ),
      );
    });
  }
}

extension KnowledgeMetaQueryFilter
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QFilterCondition> {
  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition> idEqualTo(
    Id value,
  ) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'id', value: value),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition>
  idGreaterThan(Id value, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'id',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition> idLessThan(
    Id value, {
    bool include = false,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'id',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition> idBetween(
    Id lower,
    Id upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'id',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
        ),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition>
  versionEqualTo(int value) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.equalTo(property: r'version', value: value),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition>
  versionGreaterThan(int value, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.greaterThan(
          include: include,
          property: r'version',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition>
  versionLessThan(int value, {bool include = false}) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.lessThan(
          include: include,
          property: r'version',
          value: value,
        ),
      );
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterFilterCondition>
  versionBetween(
    int lower,
    int upper, {
    bool includeLower = true,
    bool includeUpper = true,
  }) {
    return QueryBuilder.apply(this, (query) {
      return query.addFilterCondition(
        FilterCondition.between(
          property: r'version',
          lower: lower,
          includeLower: includeLower,
          upper: upper,
          includeUpper: includeUpper,
        ),
      );
    });
  }
}

extension KnowledgeMetaQueryObject
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QFilterCondition> {}

extension KnowledgeMetaQueryLinks
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QFilterCondition> {}

extension KnowledgeMetaQuerySortBy
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QSortBy> {
  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterSortBy> sortByVersion() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'version', Sort.asc);
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterSortBy> sortByVersionDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'version', Sort.desc);
    });
  }
}

extension KnowledgeMetaQuerySortThenBy
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QSortThenBy> {
  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterSortBy> thenById() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'id', Sort.asc);
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterSortBy> thenByIdDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'id', Sort.desc);
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterSortBy> thenByVersion() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'version', Sort.asc);
    });
  }

  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QAfterSortBy> thenByVersionDesc() {
    return QueryBuilder.apply(this, (query) {
      return query.addSortBy(r'version', Sort.desc);
    });
  }
}

extension KnowledgeMetaQueryWhereDistinct
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QDistinct> {
  QueryBuilder<KnowledgeMeta, KnowledgeMeta, QDistinct> distinctByVersion() {
    return QueryBuilder.apply(this, (query) {
      return query.addDistinctBy(r'version');
    });
  }
}

extension KnowledgeMetaQueryProperty
    on QueryBuilder<KnowledgeMeta, KnowledgeMeta, QQueryProperty> {
  QueryBuilder<KnowledgeMeta, int, QQueryOperations> idProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'id');
    });
  }

  QueryBuilder<KnowledgeMeta, int, QQueryOperations> versionProperty() {
    return QueryBuilder.apply(this, (query) {
      return query.addPropertyName(r'version');
    });
  }
}
