import { expectedChargesData, ChargeTableData } from './container.testdata';

/**
 * Scenario-specific expected charges overrides.
 * Start from the master list and override values for known scenarios.
 */
export function getExpectedChargesForScenarioId(id: string): ChargeTableData[] {
  // Start from the base master list (deep copy each entry)
  const base: ChargeTableData[] = expectedChargesData.map(c => ({ ...c }));

  // Centralize common overrides used by multiple scenarios
  const setByName = (name: string, update: Partial<ChargeTableData>) => {
    const i = base.findIndex(c => c.chargeName.trim().toLowerCase() === name.toLowerCase());
    if (i !== -1) base[i] = { ...base[i], ...update } as ChargeTableData;
  };

  // IDs that share the exact same overrides
  const scenariosWithCommonOverrides = new Set(['3', '7', '10', '13', '15', '17']);

  if (scenariosWithCommonOverrides.has(id)) {
    const commonOverrides: Array<[string, Partial<ChargeTableData>]> = [
      ['IMPORT HUB ENERGY SURCHARGE', { chargeAmount: 400, cgst: 36, sgst: 36, total: 472 }],
      ['FACILITY MANAGEMENT CHARGES TEST', { chargeAmount: 7800, cgst: 702, sgst: 702, total: 9204 }],
      ['CLP CHARGES FOR CONTAINER STUFFED AT CFS', { chargeAmount: 2000, cgst: 180, sgst: 180, total: 2360 }],
      ['IMPORT HUB EIR CHARGES', { chargeAmount: 250, cgst: 22.5, sgst: 22.5, total: 295 }],
      ['Congestion Surcharge', { chargeAmount: 2000, cgst: 180, sgst: 180, total: 2360 }],
      ['IMPORT ADMIN CHARGE', { chargeAmount: 2000, cgst: 180, sgst: 180, total: 2360 }],
      ['Import HUB - Stuffing Charges', { chargeAmount: 4000, cgst: 360, sgst: 360, total: 4720 }],
      ['CLP CHARGES', { chargeAmount: 200, cgst: 18, sgst: 18, total: 236 }],
      ['IMPORT HUB - FUEL SURCHARGE', { chargeAmount: 1300, cgst: 117, sgst: 117, total: 1534 }],
      ['MONITORING (HIGH VALUE)', { chargeAmount: 2000, cgst: 180, sgst: 180, total: 2360 }],
    ];

    for (const [name, update] of commonOverrides) {
      setByName(name, update);
    }
  }

  // Scenario 16: 40ft Tanktainer with Service Cargo (LCL Charges + Facility Management + Admin)
  // Apply targeted overrides relevant for LCL + Facility Mgmt + Admin
  if (id === '16') {
    // Facility Management Charges
    setByName('FACILITY MANAGEMENT CHARGES TEST', {
      chargeAmount: 7800,
      cgst: 702,
      sgst: 702,
      total: 9204,
    });

    // Admin charge (Import Admin Charge)
    setByName('IMPORT ADMIN CHARGE', {
      chargeAmount: 1000,
      cgst: 90,
      sgst: 90,
      total: 1180,
    });

    // LCL related charges (stuffing at CFS and stuffing charges)
    setByName('CLP CHARGES FOR CONTAINER STUFFED AT CFS', {
      chargeAmount: 1000,
      cgst: 90,
      sgst: 90,
      total: 1180,
    });

    setByName('Import HUB - Stuffing Charges', {
      chargeAmount: 2000,
      cgst: 180,
      sgst: 180,
      total: 2360,
    });

    // Documentation Charges observed in Scenario 16
    setByName('DOCUMENTATION CHARGES', {
      chargeAmount: 1000,
      cgst: 90,
      sgst: 90,
      total: 1180,
    });

    setByName('FACILITY MANAGEMENT CHARGES TEST', {
      chargeAmount: 3900,
      cgst: 351,
      sgst: 351,
      total: 4602,
    });
  }
  return base;
}
