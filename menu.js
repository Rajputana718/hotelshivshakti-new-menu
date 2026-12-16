// Hotel Shiv Shakti & Restaurant - menu (PDF se). Pure Veg.
// Format: [naam, price] ya [naam, [[option, price], ...]] ya [naam, price, description]
// Menu badalne ke liye sirf yahi file edit karein.
(function () {
  var RAW = [
    ["Soups", [
      ["Tomato Soup", 110], ["Veg Clear Soup", 110], ["Hot & Sour Soup", 110],
      ["Lemon Coriander Soup", 110], ["Sweet Corn Soup", 110]
    ]],
    ["Chinese Starters", [
      ["Chinese Bhel", 140], ["Chilli Potato", 190], ["Honey Chilli Potato", 220],
      ["Manchurian", [["Dry", 220], ["Gravy", 220]]], ["Veg Crispy", 200],
      ["Chilli Paneer", [["Dry", 240], ["Gravy", 240]]], ["Paneer Manchurian", 240],
      ["Paneer 65", 250], ["Schezwan Paneer", 230], ["Veg Sizzlers", 350],
      ["Chinese Sizzlers", 350], ["Spring Roll", 210], ["Veg Fried Rice", 180],
      ["Schezwan Fried Rice", 210], ["Paneer Fried Rice", 210], ["Crispy Corn", 240],
      ["French Fries", 110], ["Cheese Fries", 170]
    ]],
    ["Swadeshi Starters", [
      ["Mix Veg Pakora", 160], ["Paneer Pakoda", 180], ["Hara Bhara Kabab", 180],
      ["Pindi Chana", 140], ["Routed Chana", 120], ["Peanut Masala", 120]
    ]],
    ["Tandoori Starters", [
      ["Paneer Tikka", 250], ["Achari Paneer Tikka", 270], ["Malai Tikka", 290]
    ]],
    ["Bread and Butter", [
      ["Veg Sandwich", 100], ["Masala Sandwich", 100], ["Garlic Bread", 140],
      ["Cheese Grilled Sandwich", 120], ["Bread Toast", 90], ["Plain Bread", 60], ["Biscuits", 40]
    ]],
    ["Delicious Pizzas", [
      ["Margarita Cheese Pizza", 180], ["Margarita Double Cheese Pizza", 210],
      ["Onion Capsicum Cheese Pizza", 190], ["Tandoori Paneer Cheese Pizza", 210],
      ["Tandoori Corn Cheese Pizza", 230], ["Desi Tadka Hot Cheese Pizza", 250],
      ["SS Special Cheese Pizza", 250]
    ]],
    ["Pasta Mania", [
      ["Red Sauce Pasta", 220], ["White Sauce Pasta", 230], ["Pink Sauce Pasta", 250], ["Lasagna", 350]
    ]],
    ["Noodles and Chowmain", [
      ["Veg Chowmein", 170], ["Hakka Noodles", 180], ["Paneer Chowmein", 190],
      ["Singapuri Noodles", 210], ["Chilli Garlic Noodles", 210], ["Plain Maggi", 110],
      ["Veg Maggi", 120], ["Masala Maggi", 140]
    ]],
    ["Rice", [
      ["Steamed Rice", 120], ["Jeera Rice", 140], ["Veg Pulao", 160], ["Matar Pulao", 150],
      ["Veg Biryani", 180], ["Hyderabadi Veg Biryani", 230], ["Butter Khichdi", 220],
      ["Kashmiri Pulao", 250], ["Kaju Pulao", 270], ["Paneer Pulao", 250]
    ]],
    ["Salad and Papad", [
      ["Onion Salad", 40], ["Green Salad", 60], ["Kachumber Salad", 90], ["Roasted Papad", 20],
      ["Masala Roasted Papad", 40], ["Fried Papad", 25], ["Fried Masala Papad", 40], ["Chilli Fry", 50]
    ]],
    ["Khana Khazana (Dal)", [
      ["Dal Fry Butter", 180], ["Dal Tadka", 210], ["Dhaba Dal", 210], ["Dal Makhani", 230], ["Dal Handi Tadka", 350]
    ]],
    ["Kofta's", [
      ["Malai Kofta", [["Red", 240], ["White", 280]]], ["Veg Kofta", 260], ["Lavabdar Kofta", 290],
      ["Veg Hyderabadi Kofta", 320], ["SS Special Kofta", 350]
    ]],
    ["Paneer ka Khajana", [
      ["Matar Paneer", 240], ["Butter Paneer Masala", 240], ["Paneer Lavabdar", 290],
      ["Kadhai Paneer", 280], ["Paneer Do Pyaza", 290], ["Shahi Paneer", [["Red", 290], ["White", 320]]],
      ["Tawa Paneer", 320], ["Handi Paneer", 270], ["Paneer Tikka Masala", 300], ["Paneer Bhurji", 270],
      ["Chana Paneer", 270], ["Paneer Angara", 360], ["Paneer Pasanda", 360], ["Paneer Punjabi", 330]
    ]],
    ["Seasonal Sabji", [
      ["Bhindi Masala", 170], ["Gobi Masala", 170], ["Aloo Masala", 170], ["Aloo Matar", 170],
      ["Aloo Jeera", 170], ["Sev Tamatar", 170], ["Sev Curry", 190], ["Mix Veg", 250],
      ["Matar Masala", 240], ["Chana Masala", 190], ["Dahi Fry", 190]
    ]],
    ["Cream & Curry's", [
      ["Kashmiri Dam Aloo", 330], ["Methi Malai Matar", 350], ["Malai Pyaz", 340], ["Kaju Curry", 350],
      ["Kaju Masala", 350], ["Kaju Paneer", 340], ["Stuffed Capsicum", 350], ["Stuffed Tomato", 350],
      ["Cheese Paneer Tomato", 350], ["Paneer Methi Malai", 350], ["Veg Jaipuri", 320]
    ]],
    ["Tandoori Breads", [
      ["Tandoori Roti", [["Plain", 20], ["Butter", 25]]], ["Butter Naan", 45], ["Garlic Naan", 60],
      ["Kashmiri Naan", 80], ["Paneer Naan", 90], ["Stuffed Naan", 80], ["Cheese Naan", 80],
      ["Missi Roti", 40], ["Laccha Paratha", 45], ["Butter Kulcha", 70], ["Amritsari Kulcha", 90],
      ["Tawa Roti", [["Plain", 20], ["Butter", 25]]], ["Tawa Paratha", 40]
    ]],
    ["Dahi Handi", [
      ["Chach", 40], ["Lassi", 60], ["Plain Dahi", 80], ["Boondi Raita", 130], ["Veg Raita", 150], ["Mix Fruit Raita", 170]
    ]],
    ["Icecream and Desserts", [
      ["Gulab Jamun (2 Pc)", 60], ["Gulab Jamun with Ice Cream (2 Pc)", 100], ["Vanilla (2 Scoops)", 60],
      ["Chocolate (2 Scoops)", 70], ["Strawberry (2 Scoops)", 70], ["Butterscotch (2 Scoops)", 120],
      ["American Nuts (2 Scoops)", 120], ["Kesar Pista (2 Scoops)", 120]
    ]],
    ["Shakes with Icecream", [
      ["Chocolate Shake", 110], ["Strawberry Shake", 110], ["Vanilla Shake", 110],
      ["KitKat Shake", 150], ["Oreo Shake", 150], ["Kesar Malai Shake", 170]
    ]],
    ["Chai Coffee", [
      ["Tea", 30], ["Hot Coffee", 50], ["Cold Coffee", 100], ["Cold Coffee with Ice Cream", 130],
      ["Black Coffee", 50], ["Hot Milk", 60]
    ]],
    ["Mini Meals", [
      ["Aloo Paratha 2 + Dahi", 150], ["Aloo Matar Paratha 2 + Dahi", 170], ["Paneer Paratha 2 + Dahi", 190],
      ["Onion Paratha 2 + Dahi", 150], ["Sev Paratha 2 + Dahi", 160], ["Mix Veg Paratha 2 + Dahi", 190],
      ["Chola Bhatura", 190], ["Amritsari Kulcha with Chola", 240], ["Extra Bhatura", 50], ["Extra Kulcha", 70]
    ]],
    ["Thali", [
      ["Thali 1", 150, "4 Roti + Dal + Seasonal Sabji + Rice + Salad + Papad + Sweet"],
      ["Thali 2", 200, "4 Roti + Dal + Seasonal Sabji + Paneer ki Sabji + Rice + Salad + Papad + Raita + Achar + Sweet"]
    ]]
  ];

  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  window.keyOf = function (cat, item, opt) {
    return slug(cat) + "__" + slug(item) + (opt ? "__" + slug(opt) : "");
  };

  window.MENU = RAW.map(function (c) {
    return {
      name: c[0],
      id: slug(c[0]),
      items: c[1].map(function (it) {
        var o = { n: it[0], key: window.keyOf(c[0], it[0]) };
        if (Array.isArray(it[1])) {
          o.opts = it[1].map(function (x) { return { l: x[0], p: x[1], key: window.keyOf(c[0], it[0], x[0]) }; });
        } else {
          o.p = it[1];
          if (it[2]) o.d = it[2];
        }
        return o;
      })
    };
  });
})();
