import {
  CreateCustomerPropertyRequest,
  CustomerProperty,
  UpdateCustomerPropertyRequest,
} from "../../src/models/Customer";
import {
  CustomerPropertyType,
  CustomerRelationType,
  PropertyRelationType,
  PropertyType,
} from "../../src/models/common";
import { CreateWorkItemProperty, NumberSettings, WorkItemProperty } from "../../src/models/WorkItemProperty";
import { WorkItemPropertyType as V2WorkItemPropertyType } from "../../src/models/v2/WorkItemProperty";

/**
 * Property and relation type unions. Customer properties take Plane's customer set, not
 * the work item one: Plane answers FORMULA/CASCADING/RATING/SLIDER on a customer property,
 * or a RELEASE/RICH_TEXT customer relation, with a 400.
 *
 * These are compile-time checks -- ts-jest type-checks this file, so each
 * `@ts-expect-error` fails the suite if the line it guards stops being an error.
 */
describe("Customer property types", () => {
  // One literal per `@ts-expect-error`: a directive covering two values would stay
  // satisfied if only one of them were wrongly admitted.
  it("refuses FORMULA", () => {
    const create: CreateCustomerPropertyRequest = {
      display_name: "Score",
      // @ts-expect-error FORMULA is a work item property type only
      property_type: "FORMULA",
    };
    const update: UpdateCustomerPropertyRequest = {
      // @ts-expect-error FORMULA is a work item property type only
      property_type: "FORMULA",
    };

    expect([create.property_type, update.property_type]).toEqual(["FORMULA", "FORMULA"]);
  });

  it("refuses CASCADING", () => {
    const create: CreateCustomerPropertyRequest = {
      display_name: "Region",
      // @ts-expect-error CASCADING is a work item property type only
      property_type: "CASCADING",
    };
    const update: UpdateCustomerPropertyRequest = {
      // @ts-expect-error CASCADING is a work item property type only
      property_type: "CASCADING",
    };

    expect([create.property_type, update.property_type]).toEqual(["CASCADING", "CASCADING"]);
  });

  it("refuses RATING", () => {
    const create: CreateCustomerPropertyRequest = {
      display_name: "Score",
      // @ts-expect-error RATING is a work item property type only
      property_type: "RATING",
    };

    expect(create.property_type).toBe("RATING");
  });

  it("refuses SLIDER", () => {
    const create: CreateCustomerPropertyRequest = {
      display_name: "Effort",
      // @ts-expect-error SLIDER is a work item property type only
      property_type: "SLIDER",
    };

    expect(create.property_type).toBe("SLIDER");
  });

  it("refuses a RELEASE relation", () => {
    const create: CreateCustomerPropertyRequest = {
      display_name: "Release",
      property_type: "RELATION",
      // @ts-expect-error a customer property relates only to a work item or a user
      relation_type: "RELEASE",
    };

    expect(create.relation_type).toBe("RELEASE");
  });

  it("refuses a RICH_TEXT relation", () => {
    const create: CreateCustomerPropertyRequest = {
      display_name: "Notes",
      property_type: "RELATION",
      // @ts-expect-error a customer property relates only to a work item or a user
      relation_type: "RICH_TEXT",
    };

    expect(create.relation_type).toBe("RICH_TEXT");
  });

  it("accepts every customer type, including URL, EMAIL and FILE", () => {
    const types: CustomerPropertyType[] = ["TEXT", "DATETIME", "DECIMAL", "BOOLEAN", "OPTION", "RELATION"];
    const added: CustomerPropertyType[] = ["URL", "EMAIL", "FILE"];
    const relations: CustomerRelationType[] = ["ISSUE", "USER"];

    const read: Pick<CustomerProperty, "property_type" | "relation_type"> = {
      property_type: "EMAIL",
      relation_type: "USER",
    };

    expect([...types, ...added]).toHaveLength(9);
    expect(relations).toHaveLength(2);
    expect(read.property_type).toBe("EMAIL");
  });

  it("still takes a shared work item type the customer set includes", () => {
    const shared = "RELATION" satisfies PropertyType;
    const sharedRelation = "USER" satisfies PropertyRelationType;

    const create: CreateCustomerPropertyRequest = { property_type: shared, relation_type: sharedRelation };

    expect(create).toStrictEqual({ property_type: "RELATION", relation_type: "USER" });
  });

  it("refuses an unnarrowed work item type, which may be one the customer set lacks", () => {
    const wide = "FORMULA" as PropertyType;

    // @ts-expect-error PropertyType includes FORMULA and CASCADING
    const create: CreateCustomerPropertyRequest = { property_type: wide };

    expect(create.property_type).toBe("FORMULA");
  });

  it("is a subset of the work item types", () => {
    const customerType: CustomerPropertyType = "FILE";
    const customerRelation: CustomerRelationType = "ISSUE";

    const asWorkItemType: PropertyType = customerType;
    const asWorkItemRelation: PropertyRelationType = customerRelation;

    expect([asWorkItemType, asWorkItemRelation]).toEqual(["FILE", "ISSUE"]);
  });
});

describe("Work item property types", () => {
  it("types a CASCADING property", () => {
    const property: Pick<WorkItemProperty, "property_type"> = { property_type: "CASCADING" };

    expect(property.property_type).toBe("CASCADING");
  });

  it("types FORMULA, URL, EMAIL and FILE properties", () => {
    const types: PropertyType[] = ["FORMULA", "URL", "EMAIL", "FILE"];

    expect(types).toHaveLength(4);
  });

  it("treats RICH_TEXT as a relation type, not a property type", () => {
    const relation: PropertyRelationType = "RICH_TEXT";
    // @ts-expect-error RICH_TEXT is a relation type; the property is RELATION
    const propertyType: PropertyType = "RICH_TEXT";

    const property: Pick<WorkItemProperty, "property_type" | "relation_type"> = {
      property_type: "RELATION",
      relation_type: "RICH_TEXT",
    };

    expect([relation, propertyType, property.relation_type]).toEqual(["RICH_TEXT", "RICH_TEXT", "RICH_TEXT"]);
  });

  it("types a RELEASE relation", () => {
    const relation: PropertyRelationType = "RELEASE";

    expect(relation).toBe("RELEASE");
  });

  it("types RATING and SLIDER properties in v1 and v2, with a Slider's bounds", () => {
    const types: PropertyType[] = ["RATING", "SLIDER"];
    const v2Types: V2WorkItemPropertyType[] = ["RATING", "SLIDER"];
    const slider: Pick<WorkItemProperty, "property_type" | "settings"> = {
      property_type: "SLIDER",
      settings: { min: 0, max: 10 },
    };

    expect([...types, ...v2Types]).toEqual(["RATING", "SLIDER", "RATING", "SLIDER"]);
    expect(slider.settings).toEqual({ min: 0, max: 10 });
  });

  it("creates RATING and SLIDER properties", () => {
    const rating: CreateWorkItemProperty = {
      name: "score",
      display_name: "Score",
      property_type: "RATING",
      is_required: true,
    };
    const slider: CreateWorkItemProperty = {
      name: "effort",
      display_name: "Effort",
      property_type: "SLIDER",
      is_required: false,
      is_multi: false,
    };

    expect([rating.property_type, slider.property_type]).toEqual(["RATING", "SLIDER"]);
  });

  // A union reports the error on the declaration, not the field, so each object below is the
  // valid one above plus the single field the directive is about.
  it("refuses settings on a new SLIDER, whose bounds Plane sets", () => {
    // @ts-expect-error Plane refuses settings when a Slider is created
    const create: CreateWorkItemProperty = {
      name: "effort",
      display_name: "Effort",
      property_type: "SLIDER",
      is_required: false,
      settings: { min: 0, max: 10 },
    };

    expect(create.settings).toEqual({ min: 0, max: 10 });
  });

  it("refuses settings on a new RATING", () => {
    // @ts-expect-error a Rating has no settings
    const create: CreateWorkItemProperty = {
      name: "score",
      display_name: "Score",
      property_type: "RATING",
      is_required: false,
      settings: { min: 1, max: 5 },
    };

    expect(create.settings).toEqual({ min: 1, max: 5 });
  });

  it("refuses a default value on a new SLIDER", () => {
    // @ts-expect-error Plane refuses a default value for a Slider
    const create: CreateWorkItemProperty = {
      name: "effort",
      display_name: "Effort",
      property_type: "SLIDER",
      is_required: false,
      default_value: ["5"],
    };

    expect(create.default_value).toEqual(["5"]);
  });

  it("refuses is_multi on a new RATING", () => {
    // @ts-expect-error a Rating holds one value
    const create: CreateWorkItemProperty = {
      name: "score",
      display_name: "Score",
      property_type: "RATING",
      is_required: false,
      is_multi: true,
    };

    expect(create.is_multi).toBe(true);
  });
});

describe("Work item property settings", () => {
  it("lets a caller read display_format without narrowing by property type", () => {
    const readonly = (property: Pick<WorkItemProperty, "settings">) =>
      property.settings?.display_format === "readonly" || property.settings?.display_format === "multi-line";

    expect(readonly({ settings: { display_format: "readonly" } })).toBe(true);
    expect(readonly({ settings: { min: 0, max: 10 } })).toBe(false);
    expect(readonly({ settings: { placement: "main" } })).toBe(false);
  });

  it("takes empty settings for a DECIMAL, and says they hold no display_format", () => {
    const create: CreateWorkItemProperty = { property_type: "DECIMAL", display_name: "Cost", settings: {} };
    // @ts-expect-error display_format may be undefined
    const length = (settings: NumberSettings) => settings.display_format.length;

    expect(create.settings).toEqual({});
    expect(() => length({})).toThrow(TypeError);
  });
});
