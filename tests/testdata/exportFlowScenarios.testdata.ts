/**
 * Export Flow Scenarios
 * 
 * Defines high-level export workflows starting with Shipping Bill filling.
 */

import { ShippingBillCustomerInfo, ShippingBillVesselInfo, ShippingBillCargoInfo } from './shippingBill.testdata';
import { getTodaysDay, generateRandomAlphanumeric, generateRandomNumber, generateRandomAlphanumericWithFourLetterAndSevenDigit } from './utils';
import type { ExportContainerGateInData } from './exportContainerGateIn.testdata';

export interface ExportFlowScenario {
  id: string;
  description: string;
  customerInfo: ShippingBillCustomerInfo;
  vesselInfo: ShippingBillVesselInfo;
  cargoInfo: ShippingBillCargoInfo;
  jobOrder: {
    jobType: string;
    warehouseName: string;
    truckNo: string;
    nop: number;
    grossWeight: number;
    serviceName: string;
    vendorName: string;
    equipment: string;
  };
  gateIn: {
    cycle: string;
    gateInMode: string;
    transporter: string;
    truckType: string;
    driverName: string;
    driverLicenseNo: string;
    // truckNo and jobOrderNo will be provided at runtime from jobOrder and customerInfo
  };
  /** Tally step config */
  tally: {
    warehouseName: string;
    area: string;
  };
  /** Update LEO step config */
  leo: {
    leoNo: string;
  };
  /**
   * Minimal invoice config for creating Export Invoice from the Shipping Bill number
   */
  invoice: {
    customer: string;
    billingParty: string;
    address: string;
    chargeGroup: string;
    paymentTerm: string;
  };
  /** Export Container Gate-In data to be executed after LEO */
  containerGateIn: Omit<ExportContainerGateInData, 'cycle' | 'gateInMode'> & {
    cycle: 'Export';
    gateInMode: 'Export Stuffing';
  };
  /** Job Order Stuffing configuration to run after container gate-in */
  stuffJO: {
    expiryDay: string; // numeric day-of-month string
    accountHolder: string;
    serviceName: string;
    vendorText: string;
    equipmentText: string;
  };
  /** Tally Stuffing step config */
  tallyStuffing: {
    location: string; // e.g., ICTPL
    lineSealNo: string; // e.g., '9771921'
    containerSealNo: string; // e.g., '12345'
  };
  /** Invoice to raise after Tally Stuffing */
  invoiceAfterStuffing: {
    customer: string;
    billingParty: string;
    address: string;
    chargeGroup: string;
    paymentTerm: string;
  };
}

// Helper to compute next day's day-of-month as string
function getNextDayNumberString(): string {
  const now = new Date();
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  return String(next.getDate());
}

export const exportFlowScenarios: ExportFlowScenario[] = [
  {
    id: '1',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EASYWAY LOGISTICS',
      chaLicenseHolder: 'EMU LINES PVT LTD',
      exporter: 'EVERGREEN SHIPPING AGENCY PVT LTD'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'BMCTPL',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Thermo plastic',
      noOfPackages: 3,
      grossWeightKg: 3,
      fobValueRs: 1000,
      shippingBillType: 'Factory',
      stuffingType: 'Cargo With Container',
      pcinNumber: '25',
      hazardous: false
    } as ShippingBillCargoInfo,
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 3,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Export Carting',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'FINAL TEST',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO9',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '10',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EASYWAY LOGISTICS',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'ACTIVE TEST',
      trailerType: 'CHECK 123',
      driverName: 'Bhagt',
      driverLicenseNo: 'MP09DL1234',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'EASYWAY LOGISTICS',
      shippingLine: 'COSCO SHIPPING',
      lineSeal: '9771921',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 22,
      fromLocation: 'BMCTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EASYWAY LOGISTICS',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT Forklift',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771921',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EASYWAY LOGISTICS',
      billingParty: 'CHECK',
      address: 'CHECK, CHECK',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '2',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EMU LINES PVT LTD',
      chaLicenseHolder: 'EXPRESS GLOBAL LOGISTICS PVT LTD',
      exporter: 'CHECK'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Thermo plastic',
      noOfPackages: 10,
      grossWeightKg: 22,
      fobValueRs: 1000,
      shippingBillType: 'Dock',
      stuffingType: 'Cargo With Container',
      hazardous: true,
      unNo: generateRandomNumber(),
      imoCode: generateRandomAlphanumeric('IMO', 6),
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Export Carting',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'TESTING',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO9',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      trailerType: 'VT 706',
      driverName: 'Karan',
      driverLicenseNo: 'MH12DL5678',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'EMU LINES PVT LTD',
      shippingLine: 'EMIRATES SHIPPING AGENCIES INDIA PVT.LTD',
      lineSeal: '9771922',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 40,
      fromLocation: 'BMCTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EMU LINES PVT LTD',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT Forklift',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771921',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '3',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EASYWAY LOGISTICS',
      chaLicenseHolder: 'ALFA SHIPPING',
      exporter: 'EVERGREEN SHIPPING AGENCY PVT LTD'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Thermo plastic',
      noOfPackages: 3,
      grossWeightKg: 22,
      fobValueRs: 1000,
      shippingBillType: 'Factory',
      stuffingType: 'Cargo With Container',
      pcinNumber: '25',
      hazardous: false,
      unNo: generateRandomNumber(),
      imoCode: generateRandomAlphanumeric('IMO', 6),
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Destuff',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'TESTING',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO9',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'EASYWAY LOGISTICS',
      trailerType: 'Truck',
      driverName: 'Ramesh',
      driverLicenseNo: 'GJ05DL9988',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'GLOBAL EXPORTS PVT LTD',
      shippingLine: 'MAERSK LINE',
      lineSeal: '9771923',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 40,
      fromLocation: 'ICTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      serviceName: 'Loaded Delivery',
      accountHolder: 'EASYWAY LOGISTICS',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT Forklift',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771921',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '4',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EASYWAY LOGISTICS',
      chaLicenseHolder: 'ALFA SHIPPING',
      exporter: 'EVERGREEN SHIPPING AGENCY PVT LTD'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Thermo plastic',
      noOfPackages: 50,
      grossWeightKg: 22,
      fobValueRs: 1000,
      shippingBillType: 'Dock',
      stuffingType: 'Cargo With Container',
      pcinNumber: '25',
      hazardous: false,
      unNo: generateRandomNumber(),
      imoCode: generateRandomAlphanumeric('IMO', 6),
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Destuff',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'TESTING',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO9',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'EASYWAY LOGISTICS',
      trailerType: 'TRAILER',
      driverName: 'Sunil',
      driverLicenseNo: 'DL08DL4455',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'STAR EXPORTS',
      shippingLine: 'CMA CGM',
      lineSeal: '9771924',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 22,
      fromLocation: 'BMCTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EMU LINES PVT LTD',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT FORKLIFT',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771921',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '5',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EASYWAY LOGISTICS',
      chaLicenseHolder: 'ALFA SHIPPING',
      exporter: 'EVERGREEN SHIPPING AGENCY PVT LTD'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Thermo plastic',
      noOfPackages: 50,
      grossWeightKg: 23,
      fobValueRs: 1000,
      shippingBillType: 'Factory',
      stuffingType: 'Cargo With Container',
      pcinNumber: '25',
      hazardous: false,
      unNo: generateRandomNumber(),
      imoCode: generateRandomAlphanumeric('IMO', 6),
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Destuff',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'TESTING',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO10',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'EASYWAY LOGISTICS',
      trailerType: 'TRUCK',
      driverName: 'Mohan',
      driverLicenseNo: 'TN10DL2233',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'RAINBOW TRADERS',
      shippingLine: 'HAPAG LLOYD',
      lineSeal: '9771925',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 40,
      fromLocation: 'BMCTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EMU LINES PVT LTD',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT FORKLIFT',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771921',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '6',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EASYWAY LOGISTICS',
      chaLicenseHolder: 'PIONEER',
      exporter: 'EVERGREEN SHIPPING AGENCY PVT LTD'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Box',
      noOfPackages: 3,
      grossWeightKg: 22,
      fobValueRs: 1000,
      shippingBillType: 'Factory',
      stuffingType: 'Cargo With Container',
      pcinNumber: '25',
      cargoDescription: 'Plastic materials',
      hazardous: false
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Export Carting',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'TESTING',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO12',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EASYWAY LOGISTICS',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      trailerType: 'VT 706',
      driverName: 'Ajay',
      driverLicenseNo: 'KA03DL1122',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'INABATA INDIA PRIVATE LIMITED',
      shippingLine: 'COSCO SHIPPING',
      lineSeal: '9771926',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 40,
      fromLocation: 'ICTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EASYWAY LOGISTICS',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT FORKLIFT',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771926',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EASYWAY LOGISTICS',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '7',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EMU LINES PVT LTD',
      chaLicenseHolder: 'EMU LINES PVT LTD',
      exporter: 'CHECK'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Cartons',
      noOfPackages: 10,
      grossWeightKg: 23,
      fobValueRs: 50000,
      shippingBillType: 'Dock',
      stuffingType: 'Cargo With Container',
      pcinNumber: '30',
      cargoDescription: 'Heavy machinery',
      hazardous: true,
      unNo: '1208',
      imoCode: '3',
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Export Carting',
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      truckType: 'TRUCK123',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO9',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      trailerType: 'Truck',
      driverName: 'Rafiq',
      driverLicenseNo: 'RJ14DL3344',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'EVERGREEN SHIPPING AGENCY',
      shippingLine: 'NARENDRA FORWARDERS PVT LTD',
      lineSeal: '9771927',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 22,
      fromLocation: 'BMCTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EMU LINES PVT LTD',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT FORKLIFT',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771927',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  },
  {
    id: '8',
    description: 'Baseline flow: Create a Shipping Bill with standard data',
    customerInfo: {
      shippingBillNo: generateRandomAlphanumeric('SB', 6),
      shippingBillDate: getTodaysDay(),
      freightForwarder: 'EASYWAY LOGISTICS',
      chaLicenseHolder: 'SAGAR SHIPPING AGENCIES (I) PVT LTD',
      exporter: 'CHECK'
    } as ShippingBillCustomerInfo,
    vesselInfo: {
      portOfLoading: 'ICTPL',
      portOfDestination: 'TESTING',
      finalPortOfDestination: 'ICTPL'
    } as ShippingBillVesselInfo,
    cargoInfo: {
      commodity: 'test commodity',
      packageType: 'Pallet',
      noOfPackages: 20,
      grossWeightKg: 22,
      fobValueRs: 120000,
      shippingBillType: 'Factory',
      stuffingType: 'Cargo With Container',
      pcinNumber: '31',
      cargoDescription: 'Electronic gadgets',
      cartingCommunication: true,
      hazardous: false,
    },
    jobOrder: {
      jobType: 'Carting',
      warehouseName: 'WARM HOUSE',
      truckNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      nop: 3,
      grossWeight: 22,
      serviceName: 'Carting',
      vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
      equipment: 'FORKLIFTS',
    },
    gateIn: {
      cycle: 'Export',
      gateInMode: 'Export Carting',
      transporter: 'MARITIME TRANSPORTATION AND TECHNICAL SERVICES PRIVATE LIMITED',
      truckType: 'TRUCK123',
      driverName: 'Bhagt',
      driverLicenseNo: 'MPO9',
    },
    tally: {
      warehouseName: 'WARM HOUSE',
      area: '12',
    },
    leo: {
      leoNo: '12',
    },
    invoice: {
      customer: 'EASYWAY LOGISTICS',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    },
    containerGateIn: {
      cycle: 'Export',
      gateInMode: 'Export Stuffing',
      inspectionType: 'On Ground',
      trailerNo: 'TRL' + generateRandomNumber(),
      transporter: 'ALLCARGO TERMINALS PVT LTD',
      trailerType: 'TRAILER',
      driverName: 'Rakesh',
      driverLicenseNo: 'UP16DL6677',
      containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      accountHolder: 'AMAR CLEARING SERVICE PRIVATE LIMITED',
      shippingLine: 'NARENDRA FORWARDERS PVT LTD',
      lineSeal: '9771928',
      isoCode: '2000',
      tareWeight: 2,
      grossWeight: 40,
      fromLocation: 'BMCTPL',
      condition: 'SOUND',
    },
    stuffJO: {
      expiryDay: getNextDayNumberString(),
      accountHolder: 'EASYWAY LOGISTICS',
      serviceName: 'Loaded Delivery',
      vendorText: 'ALLCARGO TERMINALS PVT LTD',
      equipmentText: '10 MT FORKLIFT',
    },
    tallyStuffing: {
      location: 'ICTPL',
      lineSealNo: '9771927',
      containerSealNo: '12345',
    },
    invoiceAfterStuffing: {
      customer: 'EASYWAY LOGISTICS',
      billingParty: 'COSCO SHIPPING',
      address:
        '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'EXPORT-CYCLE-CHARGES',
      paymentTerm: 'Cash',
    }
  }
];

export function getExportFlowScenario(id: string): ExportFlowScenario | undefined {
  return exportFlowScenarios.find(s => s.id === id);
}
