import { generateRandomAlphanumericWithFourLetterAndSevenDigit, generateRandomNumber, getTodaysDay } from './utils';

export interface ExportBondingScenario {
  id: string;
  description: string;
  bondFiling: {
    igmDetails: {
      igmNo: string;
      itemNo: string;
      subItemNo: string;
      igmDateDay: string;
      mblNo: string;
      mblDateDay: string;
      hblNo: string;
      hblDateDay: string;
      vesselName: string;
      pol: string;
      shippingLine: string;
    };
    accountHolderDetails: {
      accountHolder: string;
      cha: string;
      consignee: string;
      consigneeAddress: string;
      notifyParty: string;
      notifyPartyAddress: string;
    };
    itemDetails: {
      boeNo: string;
      boeDateDay: string;
      totalNop: string;
      grossWeightMt: string;
      importType: string;
      assessableValue: string;
      dutyValue: string;
      cargoDescription: string;
      commoditySearch: string;
      commodityPick: string;
      packageType: string;
      doNo: string;
      doDateDay: string;
      deliveryModeFromDo: string;
      grossVolCbm: string;
    };
    containerDetails: {
      allocationNop: string;
      allocationCargoWeight: string;
    };
  };
  spaceCertificate: {
    expectedBondingDay: string;
    deliveryType: string;
    remarks: string;
  };
  bondPermission: {
    permissionNo: string;
  };
  inBondingJobOrder: {
    warehouse: string;
    servicePick: string;
    vendor: string;
    equipment: string;
  };
  cooc: {
    coocNo: string;
    coocDateDay: string;
  };
  invoice: {
    validityDay: string;
    billingDate: string;
    docType: 'BOE Number';
    customer: string;
    billingParty: string;
    address: string;
    chargeGroup: string;
    paymentTerm: string;
  };
  containerGateIn: {
    cycle: 'Export';
    gateInMode: 'Export Stuffing';
    inspectionType: string;
    trailerNo: string;
    transporter: string;
    trailerType: string;
    driverName: string;
    driverLicenseNo: string;
    containerNo: string;
    accountHolder: string;
    shippingLine: string;
    lineSeal: string;
    isoCode: string;
    tareWeight: number;
    grossWeight: number;
    fromLocation: string;
    condition: string;
  };
}

export const exportBondingScenarios: ExportBondingScenario[] = [
  {
    id: '1',
    description: 'Export container gate-in baseline',
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      trailerType: 'FINAL TEST',
      driverName: 'Bhagt',
      driverLicenseNo: 'MP09',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'EASYWAY LOGISTICS',
      shippingLine: 'COSCO SHIPPING',
      lineSeal: 'LS' + generateRandomNumber(),
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 22,
      fromLocation: 'BMCTPL',
      condition: 'Sound',
    },
    bondFiling: {
        igmDetails: {
          igmNo: '1147510',
          itemNo: generateRandomNumber(),
          subItemNo: generateRandomNumber(),
          igmDateDay: getTodaysDay(),
          mblNo: 'MBL' + generateRandomNumber(),
          mblDateDay: getTodaysDay(),
          hblNo: 'HBL' + generateRandomNumber(),
          hblDateDay: getTodaysDay(),
          vesselName: 'ESAEMIRATES',
          pol: 'ICTPL',
          shippingLine: 'MAERSK LINE',
        },
        accountHolderDetails: {
          accountHolder: 'COSCO SHIPPING',
          cha: 'EXPRESS GLOBAL LOGISTICS PVT',
          consignee: 'CMA CGM AGENCY PVT LTD',
          consigneeAddress: 'MUMBAI, MAHARASHTRA',
          notifyParty: 'EVERGREEN SHIPPING AGENCY',
          notifyPartyAddress: "MARATHON NEXTGEN INNOVA, 'A'",
        },
        itemDetails: {
          boeNo: 'BOE' + generateRandomNumber(),
          boeDateDay: getTodaysDay(),
          totalNop: '10',
          grossWeightMt: '20',
          importType: 'LCL',
          assessableValue: '1000',
          dutyValue: '1000',
          cargoDescription: 'TEST GOODS DESCRIPTION',
          commoditySearch: 'test commodity',
          commodityPick: 'test commodity',
          packageType: 'ICE BOX',
          doNo: '4',
          doDateDay: getTodaysDay(),
          deliveryModeFromDo: 'Loaded Delivery',
          grossVolCbm:'10'
        },
        containerDetails: {
          allocationNop: '10',
          allocationCargoWeight: '20',
        },
      },
    spaceCertificate: {
      expectedBondingDay: getTodaysDay(),
      deliveryType: 'Section 49',
      remarks: 'Testing',
    },
    bondPermission: {
      permissionNo: generateRandomNumber(),
    },
    inBondingJobOrder: {
      warehouse: 'WARM HOUSE',
      servicePick: 'LCL_DESTUFF',
      vendor: 'ALLCARGO TERMINALS PVT LTD',
      equipment: 'FORKLIFTS',
    },
    cooc: {
      coocNo: '10',
      coocDateDay: getTodaysDay(),
    },
    invoice: {
      validityDay: getTodaysDay(),
      billingDate: getTodaysDay(),
      docType: 'BOE Number',
      customer: 'COSCO SHIPPING',
      billingParty: 'AMAR CLEARING SERVICE PRIVATE LIMITED',
      address: '2 ND FLOOR ,11 A IDA MANSION , 18 VAJU KOTAK MARG, BALLARD ESTATE MUMBAI, Maharashtra, 400038',
      chargeGroup: 'BOND CYCLE',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '2',
    description: 'Export container gate-in with different transporter',
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      trailerType: 'VT 706',
      driverName: 'Bhagt',
      driverLicenseNo: 'MP09',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'EASYWAY LOGISTICS',
      shippingLine: 'COSCO SHIPPING',
      lineSeal: 'LS' + generateRandomNumber(),
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 22,
      fromLocation: 'BMCTPL',
      condition: 'Sound',
    },
    bondFiling: {
        igmDetails: {
          igmNo: '1147510',
          itemNo: generateRandomNumber(),
          subItemNo: generateRandomNumber(),
          igmDateDay: getTodaysDay(),
          mblNo: 'MBL' + generateRandomNumber(),
          mblDateDay: getTodaysDay(),
          hblNo: 'HBL' + generateRandomNumber(),
          hblDateDay: getTodaysDay(),
          vesselName: 'YM MOBILITY',
          pol: 'ICTPL',
          shippingLine: 'MAERSK LINE',
        },
        accountHolderDetails: {
          accountHolder: 'COSCO SHIPPING',
          cha: 'EXPRESS GLOBAL LOGISTICS PVT',
          consignee: 'CMA CGM AGENCY PVT LTD',
          consigneeAddress: 'MUMBAI, MAHARASHTRA',
          notifyParty: 'EVERGREEN SHIPPING AGENCY',
          notifyPartyAddress: "MARATHON NEXTGEN INNOVA, 'A'",
        },
        itemDetails: {
          boeNo: 'BOE' + generateRandomNumber(),
          boeDateDay: getTodaysDay(),
          totalNop: '10',
          grossWeightMt: '20',
          importType: 'LCL',
          assessableValue: '1000',
          dutyValue: '1000',
          cargoDescription: 'TEST GOODS DESCRIPTION',
          commoditySearch: 'test commodity',
          commodityPick: 'test commodity',
          packageType: 'ICE BOX',
          doNo: '4',
          doDateDay: getTodaysDay(),
          deliveryModeFromDo: 'Loaded Delivery',
          grossVolCbm: '10',
        },
        containerDetails: {
          allocationNop: '10',
          allocationCargoWeight: '20',
        },
      },
    spaceCertificate: {
      expectedBondingDay: getTodaysDay(),
      deliveryType: 'Section 49',
      remarks: 'Testing',
    },
    bondPermission: {
      permissionNo: generateRandomNumber(),
    },
    inBondingJobOrder: {
      warehouse: 'WARM HOUSE',
      servicePick: 'LCL_DESTUFF',
      vendor: 'ALLCARGO TERMINALS PVT LTD',
      equipment: 'FORKLIFTS',
    },
    cooc: {
      coocNo: '10',
      coocDateDay: getTodaysDay(),
    },
    invoice: {
      validityDay: getTodaysDay(),
      billingDate: getTodaysDay(),
      docType: 'BOE Number',
      customer: 'COSCO SHIPPING',
      billingParty: 'AMAR CLEARING SERVICE PRIVATE LIMITED',
      address: '2 ND FLOOR ,11 A IDA MANSION , 18 VAJU KOTAK MARG, BALLARD ESTATE MUMBAI, Maharashtra, 400038',
      chargeGroup: 'BOND CYCLE',
      paymentTerm: 'Cash',
    }
  },
];

export function getExportBondingScenario(id: string): ExportBondingScenario | undefined {
  return exportBondingScenarios.find(s => s.id === id);
}

