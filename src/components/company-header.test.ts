import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { CompanyHeader, deriveStatoVariant } from "./company-header"

// Valori reali di honey.stati_attivita (honey-core, migrazione/002_seed_data.sql)
const STATI_HONEY: Array<[codice: string, descrizione: string, atteso: string]> = [
  ["ATTIVA", "Attività in corso", "success"],
  ["CESSATA", "Attività cessata", "error"],
  ["SOSPESA", "Attività sospesa", "warning"],
  ["LIQUIDAZIONE", "In liquidazione", "warning"],
  ["FALLIMENTO", "In fallimento", "error"],
  ["SCIOGLIMENTO", "In scioglimento", "warning"],
  ["INATTIVA", "Inattiva", "warning"],
  ["ALTRO", "Altro stato", "neutral"],
]

describe("deriveStatoVariant", () => {
  it.each(STATI_HONEY)("codice %s → %s", (codice, _descrizione, atteso) => {
    expect(deriveStatoVariant(codice)).toBe(atteso)
  })

  it.each(STATI_HONEY)("descrizione di %s («%s») → %s", (_codice, descrizione, atteso) => {
    expect(deriveStatoVariant(descrizione)).toBe(atteso)
  })

  it("forme brevi usate nelle app", () => {
    expect(deriveStatoVariant("Attiva")).toBe("success")
    expect(deriveStatoVariant("Cessata")).toBe("error")
    expect(deriveStatoVariant("Chiusa")).toBe("error")
    expect(deriveStatoVariant("  ")).toBe("neutral")
  })
})

// 11/12/2026, TASK-977 fase 4: rimando ente <-> attività commerciale
const base = { tipoSoggetto: "O" as const, sottotipo: "S", nome: "Azienda di Prova", codiceFiscale: "00000000000" }
const html = (props: Record<string, unknown>) =>
  renderToStaticMarkup(createElement(CompanyHeader, { ...base, ...props } as never))

describe("CompanyHeader legame", () => {
  it("senza legame l'intestazione non cambia (nessun link)", () => {
    const out = html({})
    expect(out).not.toContain("<a ")
    expect(out).not.toContain("Attività commerciale di")
  })

  it("l'altra metà è un ente: questa è la sua attività commerciale", () => {
    const out = html({ legame: { ruolo: "ente", href: "/azienda/1", label: "COMUNE DI ESEMPIO" } })
    expect(out).toContain("Attività commerciale di")
    expect(out).toContain('href="/azienda/1"')
    expect(out).toContain("COMUNE DI ESEMPIO")
  })

  it("l'altra metà è l'attività: questo è l'ente con attività iscritta", () => {
    const out = html({ sottotipo: "E", legame: { ruolo: "attivita", href: "/azienda/2", label: "AZIENDA SPECIALE" } })
    expect(out).toContain("Ente con attività iscritta:")
    expect(out).toContain('href="/azienda/2"')
  })
})
