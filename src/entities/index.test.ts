import { describe, expect, it } from "vitest"

import { getOrgMeta, ORG_TYPE_META } from "./index"

describe("ORG_TYPE_META", () => {
  it("elenca i sei tipi di honey.organizzazione.tipo_org", () => {
    expect(Object.keys(ORG_TYPE_META).sort()).toEqual(["A", "D", "E", "N", "S", "X"])
  })

  it("N è «Non iscritta»", () => {
    expect(getOrgMeta("S").label).toBe("Impresa iscritta")
    expect(getOrgMeta("N").label).toBe("Non iscritta")
  })

  it("P non esiste più e ricade su Organizzazione", () => {
    expect(getOrgMeta("P").label).toBe("Organizzazione")
  })
})
