import pincodeModel from "../model/pincodeModel.js";

/**
 * Get geographic information (state, city) for a pincode
 * GET /api/geo/pincode/:pincode
 */
export const getPincodeInfo = async (req, res) => {
  try {
    const { pincode } = req.params;

    // Validate pincode format (6 digits)
    if (!pincode || !/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pincode format. Must be 6 digits.",
      });
    }

    // Look up pincode in database
    const pincodeData = await pincodeModel.findOne({
      pincode: Number(pincode)
    }).lean();

    if (!pincodeData) {
      return res.status(404).json({
        success: false,
        message: `Pincode ${pincode} not found in database`,
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        pincode: String(pincodeData.pincode),
        state: pincodeData.state,
        city: pincodeData.city,
      },
    });
  } catch (error) {
    console.error("Error fetching pincode info:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching pincode information",
      error: error.message,
    });
  }
};
