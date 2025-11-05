/**
 * Test Scenarios for Container Operations
 * 
 * @file Contains test scenarios for container operations
 * @module tests/testdata/containerScenarios.testdata
 */

import { generateRandomAlphanumeric, generateRandomAlphanumericWithFourLetterAndSevenDigit, generateRandomNumber, getTodaysDay } from './utils';
import { ItemFilingData } from './itemFiling.testdata';
import { ContainerDetails } from './container.testdata';
import { InvoiceTestData } from './invoice.testdata';

/**
 * Interface for container test scenario overrides
 */
export interface ContainerScenario {
  id: string;
  description: string;
  containerOverrides: Partial<ContainerDetails> & {
    nop?: number;
    cargoWeight?: number;
  };
  itemFilingOverrides?: Partial<ItemFilingData>;
  invoiceOverrides?: Partial<InvoiceTestData>;
  loadedDelivery?: {
    expiryOffsetDays: number;
    transporter: string;
  };
  tallyImport?: {
    day: string;
    examinationPct: string;
    nopExamined: string;
    weightExamined: string;
    volumeExaminedPct: string;
    condition: string;
    remarks: string;
  };
}

/**
 * Test scenarios for container operations
 */
export const containerTestScenarios: ContainerScenario[] = [
  // Standard 20ft Dry Van with Hazardous Cargo
  {
    id: '1',
    description: '20ft Dry Van with Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '20',
      grossWeight: 20,
      hazardous: true,
      imdgClass: 'Class 9',
      unNo: '1993',
      deliveryMode: 'Destuff Delivery',
      condition: 'Sound',
      vessel: 'MSC MICHAELA',
      shippingLine: 'EMIRATES SHIPPING AGENCIES',
      isoCode: '2000',
      lineSealNo: 'LS12345',
      physicalSeal: 'PS12345',
      eirNo: 'EIR12345',
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import',
      tareWeight: 2.3,
      cargoWeight: 20,
      nop: 10,
      fromLocation: 'BMCTPL'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1142014",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'MSC MICHAELA',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6)
      },
      itemDetails: {
        packageType: 'Pallet',
        grossWeight: 23,
        saidToContainQuantity: 10,
      },
      accountHolderDetails: {
        cha: 'EMU LINES PVT LTD'
      }
    },
    invoiceOverrides: {
      docType: 'IGM Item Number',
      customer: 'COSCO SHIPPING',
      billingParty: 'COSCO SHIPPING',
      address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'ACTIVE IMPORT CHARGE',
      paymentTerm: 'Cash',
      billingDate: getTodaysDay(),
      cycle: 'Import',
      status: 'Draft',
      amount: 1000,
      currency: 'USD'
    }
  },
  {
    id: '2',
    description: '20ft Reefer Container with Non-Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'RF (Reefer)',
      size: '20',
      grossWeight: 23,
      hazardous: false,
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'MSC MICHAELA',
      shippingLine: 'EMIRATES SHIPPING AGENCIES',
      isoCode: '2030',
      tareWeight: 2.3,
      cargoWeight: 23,
      nop: 0,
      fromLocation: 'ICTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import',
      setTemperature: '0',
      temperature: '0',
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1141886",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'INTERASIA PROGRESS',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'EMIRATES SHIPPING AGENCIES INDIA PVT.LTD.'
      },
      itemDetails: {
        packageType: 'Carton',
        grossWeight: 20,
        saidToContainQuantity: 15
      },
      accountHolderDetails: {
        cha: 'EMU LINES PVT LTD'
      }
    },
  },
  {
    id: '3',
    description: '40ft Dry Van with Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '40',
      grossWeight: 25,
      hazardous: true,
      imdgClass: 'Class 9',
      unNo: '1993',
      deliveryMode: 'Destuff Delivery',
      condition: 'Sound',
      vessel: 'MSC MICHAELA',
      shippingLine: 'EMIRATES SHIPPING AGENCIES',
      isoCode: '42V0',
      tareWeight: 2.3,
      cargoWeight: 25,
      nop: 0,
      fromLocation: 'BMCTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "23456890",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'CMACGMIND',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'EMIRATES SHIPPING AGENCIES INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'Wrapped',
        grossWeight: 25,
        saidToContainQuantity: 8,
      },
      accountHolderDetails: {
        cha: 'EMU LINES PVT LTD'
      }
    },
    invoiceOverrides: {
      docType: 'IGM Item Number',
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'ACTIVE IMPORT CHARGE',
      paymentTerm: 'Cash',
      billingDate: getTodaysDay(),
      cycle: 'Import',
      status: 'Draft',
      amount: 1500,
      currency: 'USD'
    }
  },
  {
    id: '4',
    description: '20ft Dry Van with Hazardous Cargo and 20% Examination',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '20',
      grossWeight: 20,
      hazardous: true,
      imdgClass: 'Class 3',
      unNo: '1202',
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'APL GWANGYANG',
      shippingLine: 'EMIRATES SHIPPING AGENCIES',
      isoCode: '2000',
      tareWeight: 2.3,
      cargoWeight: 20,
      nop: 0,
      fromLocation: 'INNSA1',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    loadedDelivery: {
      expiryOffsetDays: 5,
      transporter: 'ACTIVE TEST'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1212356",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'test1',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'EMIRATES SHIPPING AGENCIES INDIA PVT.LTD.'
      },
      itemDetails: {
        packageType: 'Rolls',
        grossWeight: 19,
        saidToContainQuantity: 12,
        examinationType: 'Seal Cut and Examination',
        examinationPercentage: 20,
        importType: "FCL",
      },
      accountHolderDetails: {
        cha: 'NARENDRA FORWARDERS PVT LTD (CHEMBUR)'
      } 
    },
    tallyImport: {
      day: getTodaysDay(),
      examinationPct: '20',
      nopExamined: '12',
      weightExamined: '19',
      volumeExaminedPct: '10',
      condition: 'Sound',
      remarks: 'Auto Tally after JO'
    }
  },
  {
    id: '5',
    description: '40ft Dry Van with Hazardous Cargo and Weight <23MT',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '40',
      grossWeight: 22,
      hazardous: true,
      imdgClass: 'Class 2',
      unNo: '1993',
      deliveryMode: 'Destuff Delivery',
      condition: 'SOUND',
      vessel: 'ESAEMIRATES',
      shippingLine: 'Ocean Network Express Pvt Ltd',
      isoCode: '2200',
      tareWeight: 3.8,
      cargoWeight: 22,
      nop: 0,
      fromLocation: 'ICTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1137550",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'APL GWANGYANG',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'MAERSK INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'DRUMS',
        grossWeight: 28,
        saidToContainQuantity: 20
      },
      accountHolderDetails: {
        cha: 'CHECK'
      }
    },
  },
  {
    id: '6',
    description: '20ft Flat Rack with Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'FR (Flat Rack)',
      size: '20',
      grossWeight: 21,
      hazardous: true,
      imdgClass: 'Class 4',
      unNo: '1824',
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'YOKOHAMA STAR',
      shippingLine: 'COSCO SHIPPING',
      isoCode: '2030',
      tareWeight: 3,
      cargoWeight: 21,
      nop: 0,
      fromLocation: 'JAWAHARLAL NEHRU PORT AUTHORITY',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import',
      setTemperature: '5',
      temperature: '5',
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1138016",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'TENO',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'EMIRATES SHIPPING AGENCIES INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'PALLET',
        grossWeight: 22,
        saidToContainQuantity: 18
      },
      accountHolderDetails: {
        cha: 'AMAR CLEARING SERVICE PRIVATE LIMITED'
      }
    },
  },
  {
    id: '7',
    description: '40ft Dry Van with Heavy Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '40',
      grossWeight: 28,
      hazardous: false,
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'INTERASIA PROGRESS',
      shippingLine: 'Ocean Network Express Pvt Ltd',
      isoCode: '42V0',
      tareWeight: 4,
      cargoWeight: 28,
      nop: 0,
      fromLocation: 'ICTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1133814",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'MSC JOANNA',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'MAERSK INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'Rolls',
        grossWeight: 30,
        saidToContainQuantity: 25
      },
      accountHolderDetails: {
        cha: 'EXPRESS GLOBAL LOGISTICS PVT LTD'    
      }
    },
    invoiceOverrides: {
      storageDays: 4,
    }
  },
  {
    id: '8',
    description: '20ft Dry Van with Non-Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '20',
      grossWeight: 19,
      hazardous: false,
      condition: 'Sound',
      vessel: 'MSC',
      shippingLine: 'MSC AGENCY INDIA PVT LTD',
      isoCode: '2010',
      tareWeight: 2.5,
      cargoWeight: 19,
      nop: 0,
      fromLocation: 'INNSA1',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),    eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "9241281",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'EVER ELITE',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'MSC'
      },
      itemDetails: {
        packageType: 'Dry Utils',
        grossWeight: 21,
        saidToContainQuantity: 14
      },
      accountHolderDetails: {
        cha: 'EXPRESS GLOBAL LOGISTICS PVT LTD'    
      }
    },
    invoiceOverrides: {
      docType: 'IGM Item Number',
      customer: 'INABATA INDIA PRIVATE LIMITED',
      billingParty: 'COSCO SHIPPING',
      address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'ACTIVE IMPORT CHARGE',
      paymentTerm: 'Credit',
      billingDate: getTodaysDay(),
      storageDays: 3,
      cycle: 'Import',
      status: 'Draft',
      amount: 1200,
      currency: 'USD'
    }
  },
  {
    id: '9',
    description: '20ft Dry Van with Standard Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '20',
      grossWeight: 20,
      hazardous: false,
      condition: 'Sound',
      vessel: 'MSC',
      shippingLine: 'MSC AGENCY INDIA PVT LTD',
      isoCode: '2010',
      tareWeight: 2.6,
      cargoWeight: 20,
      nop: 0,
      fromLocation: 'BMCTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),  eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "9967419",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'XPRESS CAPELLA',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'MSC'
      },
      itemDetails: {
        packageType: 'Pallet',
        grossWeight: 24,
        saidToContainQuantity: 11
      },
      accountHolderDetails: {
        cha: 'EMU LINES PVT LTD'    
      }
    },
    invoiceOverrides: {
      storageDays: 3,
    }
  },
  {
    id: '10',
    description: '40ft Open Top with Heavy Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'OT (Open Top)',
      size: '40',
      grossWeight: 28,
      hazardous: true,
      imdgClass: 'Class 5',
      unNo: '1863',
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'MAERSK FLORENCE',
      shippingLine: 'MSC AGENCY INDIA PVT LTD',
      isoCode: '4251',
      tareWeight: 4,
      cargoWeight: 28,
      nop: 0,
      fromLocation: 'INNSA1GTI1'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: '9967419',
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'XPRESS CAPELLA',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'COSCO SHIPPING LINES'
      },
      itemDetails: {
        packageType: 'Pallet',
        grossWeight: 27,
        saidToContainQuantity: 16
      },
      accountHolderDetails: {
        cha: 'AMAR CLEARING SERVICE PRIVATE LIMITED'    
      }
    },
    invoiceOverrides: {
      docType: 'IGM Item Number',
      customer: 'EMU LINES PVT LTD',
      billingParty: 'COSCO SHIPPING',
      address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'ACTIVE IMPORT CHARGE',
      paymentTerm: 'Cash',
      billingDate: getTodaysDay(),
      cycle: 'Import',
      status: 'Draft',
      amount: 2500,
      currency: 'USD',
      storageDays: 4,

    }
  },
  {
    id: '11',
    description: '20ft Reefer with Hazardous Cargo and Survey Requirement',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'RF (Reefer)',
      size: '20',
      grossWeight: 26,
      hazardous: true,
      imdgClass: 'Class 6',
      unNo: '2024',
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'CONTI CONQUEST',
      shippingLine: 'CMA CGM AGENCY PVT LTD',
      isoCode: '2030',
      tareWeight: 4.2,
      cargoWeight: 26,
      nop: 0,
      fromLocation: 'BMCTPL',
      setTemperature: '0',
      temperature: '0',
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: '1135179',
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'WAN HAI 622',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'COSCO SHIPPING'
      },
      itemDetails: {
        packageType: 'ICE BOX',
        grossWeight: 22,
        saidToContainQuantity: 13,
        examinationType: 'Seal Cut and Examination',
        examinationPercentage: 25
      },
      accountHolderDetails: {
        cha: 'EXPRESS GLOBAL LOGISTICS PVT LTD'    
      }
    },
    tallyImport: {
      day: getTodaysDay(),
      examinationPct: '25',
      nopExamined: '10',
      weightExamined: '18',
      volumeExaminedPct: '8',
      condition: 'Sound',
      remarks: 'Testing'
    },
    invoiceOverrides: {
      docType: 'IGM Item Number',
      customer: 'INABATA INDIA PRIVATE LIMITED',
      billingParty: 'COSCO SHIPPING',
      address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'ACTIVE IMPORT CHARGE',
      paymentTerm: 'Cash',
      billingDate: getTodaysDay(),
      cycle: 'Import',
      status: 'Draft',
      amount: 2200,
      currency: 'USD',
      storageDays: 6,
    }
  },
  {
    id: '12',
    description: '20ft Dry Van with High Value Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '20',
      grossWeight: 21,
      hazardous: false,
      deliveryMode: 'Loaded Delivery (Factory Destuffing)',
      condition: 'Sound',
      vessel: 'XPRESS CAPELLA',
      shippingLine: 'Ocean Network Express Pvt Ltd',
      isoCode: '2000',
      tareWeight: 3,
      cargoWeight: 21,
      nop: 0,
      fromLocation: 'JAWAHARLAL NEHRU PORT AUTHORITY',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),   eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: generateRandomAlphanumeric('IGM', 6),
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'test 2',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'HAPAG-LLOYD INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'Dry Utils',
        grossWeight: 21,
        saidToContainQuantity: 18
      },
      accountHolderDetails: {
        cha: 'AMAR CLEARING SERVICE PRIVATE LIMITED'    
      }
    }
  },
  {
    id: '13',
    description: '40ft Open Top with Hazardous Cargo and 20% Examination',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'OT (Open Top)',
      size: '40',
      grossWeight: 22,
      hazardous: false,
      deliveryMode: 'Factory Destuffing',
      condition: 'Sound',
      vessel: 'MSC MICHAELA',
      shippingLine: 'MSC',
      isoCode: '4251',
      tareWeight: 3.7,
      cargoWeight: 22,
      nop: 0,
      fromLocation: 'BMCTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: generateRandomAlphanumeric('IGM', 6),
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'test',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'HAPAG-LLOYD INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'PALLET',
        grossWeight: 20,
        saidToContainQuantity: 10
      },
      accountHolderDetails: {
        cha: 'AMAR CLEARING SERVICE PRIVATE LIMITED'    
      }
    },
  },
  {
    id: '14',
    description: '20ft Open Top with Standard Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'OT (Open Top)',
      size: '20',
      grossWeight: 20,
      hazardous: false,
      deliveryMode: 'Destuff Delivery',
      condition: 'Sound',
      vessel: 'CMACGMIND',
      shippingLine: 'CMA CGM AGENCY PVT LTD',
      isoCode: '2050',
      tareWeight: 2.9,
      cargoWeight: 20,
      nop: 0,
      fromLocation: 'ICTPL',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1234567",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'JIRA BHUM',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'HAPAG-LLOYD INDIA PVT. LTD.'
      },
      itemDetails: {
        packageType: 'Drum',
        grossWeight: 20,
        saidToContainQuantity: 22
      },
      accountHolderDetails: {
        cha: 'SAGAR SHIPPING AGENCIES (I) PVT LTD'    
      }
    }
  },
  {
    id: '15',
    description: '40ft Dry Van with Hazardous Cargo and 20% Examination',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'DV (Dry Van)',
      size: '40',
      grossWeight: 22,
      hazardous: true,
      imdgClass: 'Class 2',
      unNo: '1993',
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'YOKOHAMA STAR',
      shippingLine: 'COSCO SHIPPING',
      isoCode: '42G0',
      tareWeight: 3.8,
      cargoWeight: 22,
      nop: 0,
      fromLocation: 'INNSA1GTI1',
      lineSealNo: generateRandomAlphanumeric('LS',6),
      physicalSeal: generateRandomAlphanumeric('PS',6),
      eirNo: generateRandomAlphanumeric('EIR',6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1133731",
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'OOCL ATLANTA',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'COSCO SHIPPING'
      },
      itemDetails: {
        packageType: 'Dry Utils',
        grossWeight: 23,
        saidToContainQuantity: 19,
        examinationType: 'Seal Cut and Examination',
        examinationPercentage: 20
      },
      accountHolderDetails: {
        cha: 'EXPRESS GLOBAL LOGISTICS PVT LTD'    
      }
    },
    tallyImport: {
      day: getTodaysDay(),
      examinationPct: '20',
      nopExamined: '12',
      weightExamined: '19',
      volumeExaminedPct: '10',
      condition: 'Sound',
      remarks: 'Testing'
    }
  },
  {
    id: '16',
    description: '40ft Tanktainer with Service Cargo (LCL Charges + Facility Management + Admin)',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'TK (Tanktainer)',
      size: '40',
      grossWeight: 3,
      hazardous: false,
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'CMACGMIND',
      shippingLine: 'MSC',
      isoCode: '22K8',
      tareWeight: 1.2,
      cargoWeight: 3,   
      nop: 0,
      fromLocation: 'BMCTPL', 
      lineSealNo: generateRandomAlphanumeric('LS', 6),
      physicalSeal: generateRandomAlphanumeric('PS', 6),
      eirNo: generateRandomAlphanumeric('EIR', 6),
      eirDate: getTodaysDay(),
      scanType: 'F',
      importType: 'Import'
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: "1134014",
        itemNo: Number(generateRandomNumber()),
        subItemNo:  Number(generateRandomNumber()),
        vesselName: 'WAN HAI 503',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('MBL', 6),
        shippingLine: 'MSC',
      },
      itemDetails: {
        packageType: 'PALLET',
        grossWeight: 28,
        saidToContainQuantity: 21,
      importType: 'LCL',

      },
      accountHolderDetails: {
        cha: 'EMU LINES PVT LTD'
      }
    }
  },
  {
    id: '17',
    description: '40ft Reefer with Non-Hazardous Cargo',
    containerOverrides: {
      containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
      type: 'RF (Reefer)',
      size: '40',
      grossWeight: 24,
      hazardous: false,
      deliveryMode: 'Loaded Delivery',
      condition: 'Sound',
      vessel: 'MSC JOANNA',
      shippingLine: 'MSC',
      isoCode: '42R0',
      tareWeight: 4.5,
      cargoWeight: 24,
      nop: 0,
      fromLocation: 'JAWAHARLAL NEHRU PORT AUTHORITY',
      setTemperature: '0',
      temperature: '0',
    },
    itemFilingOverrides: {
      igmDetails: {
        igmNo: 'GGHHS',
        itemNo: Number(generateRandomNumber()),
        subItemNo: Number(generateRandomNumber()),
        vesselName: 'MSC',
        mblNo: generateRandomAlphanumeric('MBL', 6),
        hblNo: generateRandomAlphanumeric('HBL', 6),
        shippingLine: 'EMIRATES SHIPPING AGENCIES INDIA PVT.LTD.'
      },
      itemDetails: {
        packageType: 'ICE BOX',
        grossWeight: 22,
        saidToContainQuantity: 15,
      },
      accountHolderDetails: {
        cha: 'EXPRESS GLOBAL LOGISTICS PVT LTD'    
      }
    },
    invoiceOverrides: {
      docType: 'IGM Item Number',
      customer: 'INABATA INDIA PRIVATE LIMITED',
      billingParty: 'COSCO SHIPPING',
      address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
      chargeGroup: 'ACTIVE IMPORT CHARGE',
      paymentTerm: 'Cash',
      billingDate: getTodaysDay(),
      cycle: 'Import',
      status: 'Draft',
      amount: 2200,
      currency: 'USD',
      storageDays: 3,
    }
  },
];

/**
 * Get test scenarios by IDs
 * @param ids Array of scenario IDs to retrieve
 * @returns Array of matching test scenarios
 */
export function getTestScenarios(ids: string[]): ContainerScenario[] {
  return containerTestScenarios.filter(scenario => ids.includes(scenario.id));
}

/**
 * Get a single test scenario by ID
 * @param id Scenario ID to retrieve
 * @returns The matching test scenario or undefined if not found
 */
export function getTestScenario(id: string): ContainerScenario | undefined {
  return containerTestScenarios.find(scenario => scenario.id === id);
}
