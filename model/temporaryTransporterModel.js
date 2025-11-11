import mongoose from "mongoose";

const temporaryTransporterModel = new mongoose.Schema(
  {
    // Customer reference
    customerID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "customers",
      required: true,
    },

    // ─── COMPANY DETAILS (AddVendor v2 format) ────────────────────────────────
    companyName: {
      type: String,
      required: true,
    },
    legalCompanyName: String,
    displayName: String,
    subVendor: Boolean,

    // ─── CONTACT INFO ──────────────────────────────────────────────────────────
    contactPersonName: String,
    vendorPhoneNumber: String,
    vendorEmailAddress: String,

    // Additional/primary contacts
    primaryContactName: String,
    primaryContactPhone: String,
    primaryContactEmail: String,

    // ─── BUSINESS DETAILS ──────────────────────────────────────────────────────
    gstin: String,
    vendorCode: String,

    // ─── LOCATION/ADDRESS (AddVendor v2 format) ───────────────────────────────
    address: String,
    geo: {
      pincode: String,
      state: String,
      city: String,
    },

    // ─── TRANSPORT CONFIGURATION ───────────────────────────────────────────────
    transportMode: String, // e.g., "Surface", "Air"
    volumetric: {
      unit: String,          // e.g., "kg", "cm"
      divisor: Number,       // e.g., 5000 for volumetric weight calculation
      cubicFeet: Number,     // optional cubic feet conversion
    },

    // ─── CHARGES (AddVendor v2 format - 12 fields) ────────────────────────────
    charges: {
      docketCharges: { type: Number, default: 0 },
      fuelSurcharge: { type: Number, default: 0 },
      greenTax: { type: Number, default: 0 },
      daccCharges: { type: Number, default: 0 },
      handlingCharges: { type: Number, default: 0 },
      odaCharges: { type: Number, default: 0 },
      minFreightCharges: { type: Number, default: 0 },
      codCharges: { type: Number, default: 0 },
      fovCharges: { type: Number, default: 0 },
      rovCharges: { type: Number, default: 0 },
      appointmentDeliveryCharges: { type: Number, default: 0 },
      otherCharges: { type: Number, default: 0 },
    },

    // ─── ZONE RATES (AddVendor v2 format) ──────────────────────────────────────
    // Structure: { "N1": { "S1": 100.50, "S2": 120.75 }, "N2": { ... } }
    zoneRates: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },

    // ─── METADATA ──────────────────────────────────────────────────────────────
    sources: {
      createdFrom: { type: String, default: 'AddVendor v2' },
    },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'approved', 'rejected'],
      default: 'submitted',
    },

    // ─── LEGACY FIELDS (backward compatibility) ────────────────────────────────
    vendorPhone: Number,     // old format
    vendorEmail: String,     // old format
    gstNo: String,           // old format (use gstin instead)
    mode: String,            // old format (use transportMode instead)
    state: String,           // old format (use geo.state instead)
    pincode: Number,         // old format (use geo.pincode instead)

    // ─── LEGACY PRICES STRUCTURE (backward compatibility) ──────────────────────
    prices: {
      priceRate: {
        minWeight: { type: Number, default: 0 },
        docketCharges: { type: Number, default: 0 },
        fuel: { type: Number, default: 0 },
        rovCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        insuaranceCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        odaCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        codCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        prepaidCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        topayCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        handlingCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        fmCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        appointmentCharges: {
          variable: { type: Number, default: 0 },
          fixed: { type: Number, default: 0 },
        },
        divisor: { type: Number, default: 1 },
        minCharges: { type: Number, default: 0 },
        greenTax: { type: Number, default: 0 },
        daccCharges: { type: Number, default: 0 },
        miscellanousCharges: { type: Number, default: 0 },
      },
      priceChart: mongoose.Schema.Types.Mixed, // Legacy format
    },
  },
  {
    timestamps: true,
    strict: false // Allow additional fields not defined in schema
  }
);

export default mongoose.model(
  "temporaryTransporters",
  temporaryTransporterModel
);
