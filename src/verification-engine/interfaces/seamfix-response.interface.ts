import { SeamfixStatus } from '../enums';

export interface IDriverLicenseResponse {
  responseCode: string;
  description: string;
  verificationType: string;
  verificationStatus: SeamfixStatus;
  transactionStatus: string;
  transactionReference: string;
  transactionDate: string;
  searchParameter: string;
  callBackUrl: string | null;
  livenessScore: number;
  paymentRef: string | null;
  response: {
    gender: string;
    issuedDate: string;
    stateOfIssuance: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    residence_state: string | null;
    first_state_of_issuance: string;
    residence_address_line1: string;
    residence_town: string | null;
    residence_lga: string | null;
    application_first_issued_date: string | null;
    dob: string;
    disability: string | null;
    facial_mark: string | null;
    glasses: string | null;
    height: string | null;
    self_origin_lga: string | null;
    mobile: string | null;
    maiden_name: string | null;
    birth_country: string | null;
    previous_dl_number: string | null;
    birth_state: string | null;
    license: {
      class: string | null;
      description: string | null;
    };
    expiredDate: string;
    photo: string;
  };
  faceMatch: null;
}

export interface IVotersCardResponse {
  responseCode: string;
  description: string;
  verificationType: string;
  verificationStatus: SeamfixStatus;
  transactionStatus: string;
  transactionReference: string;
  transactionDate: string;
  searchParameter: string;
  callBackUrl: null;
  livenessScore: 0.0;
  paymentRef: null;
  response: {
    vin: string;
    country: string;
    state: string;
    lga: string;
    document: string;
    address: string;
    occupation: string;
    gender: string;
    photo: string;
    id_number: string;
    expiration_date: string;
    full_name: string;
    yob: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    phone_number2: string;
  };
  faceMatch: null;
}

export interface ININResponse {
  responseCode: string;
  description: string;
  verificationType: string;
  verificationStatus: SeamfixStatus;
  transactionStatus: string;
  transactionReference: string;
  transactionDate: string;
  searchParameter: string;
  response: [
    {
      batchid: string | null;
      birthcountry: string;
      birthdate: string;
      birthlga: string;
      birthstate: string;
      cardstatus: null;
      centralID: string;
      documentno: null;
      educationallevel: string;
      email: string;
      emplymentstatus: string;
      firstname: string;
      gender: string;
      heigth: string;
      maidenname: string | null;
      maritalstatus: string;
      middlename: string;
      nin: string;
      nok_address1: string;
      nok_address2: string;
      nok_firstname: string;
      nok_lga: string;
      nok_middlename: string;
      nok_postalcode: string;
      nok_state: string;
      nok_surname: string;
      nok_town: string;
      nspokenlang: string;
      ospokenlang: string;
      othername: string | null;
      pfirst_name: string;
      photo: string;
      pmiddlename: string;
      profession: string;
      psurname: string;
      religion: string;
      residence_AdressLine1: string;
      residence_AdressLine2: null;
      residence_Town: string;
      residence_lga: string;
      residence_postalcode: string | null;
      residence_state: string;
      residencestatus: string;
      self_origin_lga: string;
      self_origin_place: string;
      self_origin_state: string;
      signature: string;
      surname: string;
      telephoneno: string;
      title: string;
      trackingId: string;
    },
  ];
}

export interface IBankAccountResponse {
  responseCode: string;
  description: string;
  verificationType: string;
  verificationStatus: SeamfixStatus;
  transactionStatus: string;
  transactionReference: string;
  transactionDate: string;
  searchParameter: string;
  callBackUrl: string | null;
  livenessScore: number;
  paymentRef: string | null;
  response: {
    full_name: string;
    bank_name: string;
    account_number: string;
    bank_code: string | null;
    message: string | null;
  };
  faceMatch: string | null;
}
