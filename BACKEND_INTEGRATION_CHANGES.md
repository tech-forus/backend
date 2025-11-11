# Backend Integration Changes for AddVendor v2

## Summary
This document outlines the backend changes made to support the AddVendor v2 frontend feature. The changes fix critical data storage issues and ensure full integration with the frontend application.

## Issues Fixed

### 1. ❌ Data Not Being Stored
**Problem:** The `addTiedUpCompany` endpoint was expecting old data format (individual fields) but the frontend was sending a new format with `vendorJson` containing all vendor data.

**Solution:** Completely rewrote the `addTiedUpCompany` controller to:
- Parse and handle the `vendorJson` field from frontend
- Support both Excel and JSON priceChart files
- Store all vendor data including zoneRates, volumetric settings, and charges
- Maintain backward compatibility with legacy format

### 2. ❌ Missing DELETE Endpoint
**Problem:** Frontend needed to delete temporary transporters but the endpoint didn't exist.

**Solution:** Added `deleteTemporaryTransporter` controller and route:
- `DELETE /api/transporter/temporary/:id`
- Includes security check to ensure users can only delete their own vendors

### 3. ❌ Missing Pincode Lookup
**Problem:** Frontend needed geographic data (state, city) for pincodes but the endpoint didn't exist.

**Solution:** Created new geo controller and route:
- `GET /api/geo/pincode/:pincode`
- Returns state and city information from the pincode database

### 4. ⚠️ Incomplete Data Model
**Problem:** The temporary transporter model didn't support all fields from the AddVendor v2 frontend.

**Solution:** Updated the model to include:
- Contact information (multiple contacts)
- Geographic data (geo object with pincode, state, city)
- Transport configuration (mode, volumetric settings)
- Complete charges object (12 charge fields)
- Zone rates (key pricing data)
- Metadata (sources, status)
- Backward compatibility with legacy fields

## Files Changed

### Modified Files
1. **controllers/transportController.js**
   - Rewrote `addTiedUpCompany` function to handle vendorJson format
   - Added `deleteTemporaryTransporter` function

2. **routes/transporterRoute.js**
   - Added DELETE route for temporary transporters
   - Updated imports

3. **model/temporaryTransporterModel.js**
   - Added all AddVendor v2 fields (contact info, geo, volumetric, charges, zoneRates)
   - Maintained backward compatibility with legacy fields
   - Added proper documentation and structure

4. **index.js**
   - Added geo route import and configuration

### New Files
1. **controllers/geoController.js**
   - Created `getPincodeInfo` function for pincode lookup

2. **routes/geoRoute.js**
   - Created route for pincode lookup endpoint

## API Endpoints

### Updated Endpoints

#### POST /api/transporter/addtiedupcompanies
**Purpose:** Save vendor data from AddVendor v2 form

**Request Format:**
```
Content-Type: multipart/form-data

Fields:
- customerID: ObjectId (from JWT token)
- companyName: String
- vendorJson: String (JSON stringified vendor object)
- priceChart: File (optional - Excel or JSON)
```

**VendorJson Structure:**
```json
{
  "companyName": "Vendor Name",
  "contactPersonName": "John Doe",
  "vendorPhoneNumber": "9876543210",
  "vendorEmailAddress": "vendor@example.com",
  "gstin": "29ABCDE1234F1Z5",
  "address": "123 Main St",
  "geo": {
    "pincode": "560001",
    "state": "Karnataka",
    "city": "Bangalore"
  },
  "transportMode": "Surface",
  "volumetric": {
    "unit": "cm",
    "divisor": 5000
  },
  "charges": {
    "docketCharges": 50,
    "fuelSurcharge": 15,
    "greenTax": 10,
    // ... 9 more charge fields
  },
  "zoneRates": {
    "N1": { "S1": 100.50, "S2": 120.75 },
    "N2": { "S1": 105.00, "S2": 125.00 }
  },
  "status": "submitted",
  "sources": {
    "createdFrom": "AddVendor v2"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Vendor data saved successfully for verification",
  "data": {
    "_id": "...",
    "companyName": "...",
    "status": "submitted",
    "createdAt": "..."
  }
}
```

### New Endpoints

#### GET /api/transporter/temporary
**Purpose:** Retrieve all temporary transporters for a customer

**Auth:** Required (Bearer token)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "companyName": "...",
      "contactPersonName": "...",
      // ... all vendor fields
    }
  ]
}
```

#### DELETE /api/transporter/temporary/:id
**Purpose:** Delete a temporary transporter

**Auth:** Required (Bearer token)

**Response:**
```json
{
  "success": true,
  "message": "Temporary transporter deleted successfully",
  "data": {
    "_id": "...",
    "companyName": "..."
  }
}
```

#### GET /api/geo/pincode/:pincode
**Purpose:** Get state and city for a pincode

**Auth:** Not required

**Example:** `GET /api/geo/pincode/560001`

**Response:**
```json
{
  "success": true,
  "data": {
    "pincode": "560001",
    "state": "Karnataka",
    "city": "Bangalore"
  }
}
```

## Testing Recommendations

1. **Test vendor submission:**
   - Submit vendor with all fields from AddVendor v2 frontend
   - Verify data is stored in MongoDB
   - Check that zoneRates are properly saved

2. **Test file upload:**
   - Upload Excel priceChart
   - Upload JSON priceChart
   - Submit without file (should use zoneRates from vendorJson)

3. **Test vendor retrieval:**
   - Fetch temporary transporters
   - Verify all fields are returned

4. **Test vendor deletion:**
   - Delete a temporary transporter
   - Verify it's removed from database
   - Test security (can't delete other user's vendors)

5. **Test pincode lookup:**
   - Query valid pincodes
   - Query invalid pincodes (should return 404)

## Migration Notes

### Backward Compatibility
The updated model and controller maintain backward compatibility:
- Legacy fields (vendorPhone, vendorEmail, gstNo, mode, state, pincode) are still supported
- Legacy prices structure is maintained
- Old format vendor submissions will still work

### Data Format Changes
- **Old format:** Individual fields in req.body
- **New format:** vendorJson field containing complete vendor object
- Both formats are now supported

## Security Considerations

1. **Authentication:** All endpoints except pincode lookup require authentication
2. **Authorization:** Users can only delete their own temporary transporters
3. **Validation:** Pincode format validation (6 digits)
4. **File Upload:** File size limited to 5MB (configured in multer)

## Next Steps

1. **Frontend Testing:** Test all AddVendor v2 pages with the updated backend
2. **Error Handling:** Monitor for any edge cases or validation errors
3. **Performance:** Monitor database queries for optimization opportunities
4. **Admin Panel:** Create admin interface to approve/reject temporary transporters
5. **Documentation:** Update API documentation with new endpoints

## Environment Variables Required

No new environment variables are required. Existing database connection and authentication settings are sufficient.

## Database Schema Changes

The `temporaryTransporters` collection now supports:
- Flexible schema (strict: false) for future extensibility
- New fields for AddVendor v2 format
- Backward compatibility with legacy format

No migration script is required as existing documents remain valid.
