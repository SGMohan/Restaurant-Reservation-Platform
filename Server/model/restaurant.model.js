const mongoose = require("mongoose");

const RestaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    contact: { type: String, required: true },
    openingHours: { type: String, required: true },
    owner: { type: String, required: true, ref: "users" },
  },
  {
    timestamps: true,
  }
);

RestaurantSchema.index({ owner: 1 });
RestaurantSchema.index({ city: 1 });

const RestaurantModel = mongoose.model("restaurants", RestaurantSchema);
module.exports = RestaurantModel;
