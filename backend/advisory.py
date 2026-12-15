"""Farmer-friendly plain-English guidance mapped from WheatSense model outputs."""

DISEASE_GUIDANCE = {
    "healthy": {
        "farmer_title": "Healthy Wheat Leaf",
        "short_badge": "Healthy Crop",
        "status_level": "healthy",
        "summary": (
            "Good news — this leaf looks healthy, with no clear signs of Yellow Rust, "
            "Septoria spots, or major leaf damage."
        ),
        "what_to_look_for": [
            "Even green leaf color without orange-yellow powder lines.",
            "No dry tan patches speckled with tiny black dots.",
        ],
        "recommended_actions": [
            "No spray or disease treatment needed for this leaf right now.",
            "Keep walking different corners of the field once a week, especially after cool rain or heavy morning dew.",
            "Check lower and middle leaves as well, since diseases often start near the bottom of the plant.",
        ],
    },
    "yellow_rust": {
        "farmer_title": "Yellow Rust (Stripe Rust) Found",
        "short_badge": "Action Needed",
        "status_level": "alert",
        "summary": (
            "This leaf shows patterns matching Yellow Rust (Stripe Rust) — a fast-spreading "
            "fungal disease that forms dusty yellow-orange lines between leaf veins."
        ),
        "what_to_look_for": [
            "Bright yellow or orange powdery pustules arranged in narrow stripes.",
            "Yellow dust that can rub off lightly onto your fingers.",
        ],
        "recommended_actions": [
            "Walk surrounding patches in your field today to see if the rust is isolated to a few hotspots or spreading widely.",
            "Share this photo and the severity level below with your local agronomist or extension worker to decide on an approved rust fungicide.",
            "Act promptly during cool, moist weather because Yellow Rust spores travel quickly on wind.",
        ],
    },
    "septoria": {
        "farmer_title": "Septoria Leaf Blotch Found",
        "short_badge": "Check Crop",
        "status_level": "warning",
        "summary": (
            "This leaf matches Septoria Leaf Blotch — a wet-weather fungal leaf spot disease "
            "that commonly splashes upward from lower leaves onto upper leaves after rain."
        ),
        "what_to_look_for": [
            "Irregular tan, yellow-brown, or dry grey-brown patches on the leaf blade.",
            "Tiny dark pepper-like specks inside older dead spots.",
        ],
        "recommended_actions": [
            "Inspect the upper canopy (especially the flag leaf) to check how far spots have moved up the plant.",
            "Speak with your local agricultural advisor if spots are reaching upper leaves during rainy conditions.",
            "Avoid walking through wet wheat plants when possible, as moisture helps spores spread from leaf to leaf.",
        ],
    },
    "other_wheat_condition": {
        "farmer_title": "Other Wheat Leaf Stress or Pest",
        "short_badge": "Needs Closer Look",
        "status_level": "warning",
        "summary": (
            "This leaf does not match healthy leaves, Yellow Rust, or Septoria. It may be "
            "another wheat issue such as aphids, brown or stem rust, powdery mildew, "
            "tan spot, or weather/nutrient stress."
        ),
        "what_to_look_for": [
            "Scattered dark-brown pustules, white powdery coating, tiny insects, or uneven scorching.",
            "Check if the highlight view shows the AI focused on the leaf spots or on surrounding soil/edges.",
        ],
        "recommended_actions": [
            "Inspect both sides of the leaf and the stem closely for insects, mildew powder, or rust dots.",
            "If the photo was taken far back with lots of soil or background, retake a sharp close-up centered on one leaf.",
            "Show the actual leaf sample to your local crop specialist before applying any chemical spray.",
        ],
    },
    "uncertain": {
        "farmer_title": "Not Sure — Please Re-take Photo or Ask an Expert",
        "short_badge": "Unsure Result",
        "status_level": "uncertain",
        "summary": (
            "The AI is less than 75% sure about this photo. Instead of risking a wrong guess, "
            "WheatSense recommends taking a clearer close-up or consulting an agricultural expert."
        ),
        "what_to_look_for": [
            "Blurry focus, strong shadows, harsh glare, or dark soil filling much of the frame.",
            "Mixed symptoms where two plant problems appear on the same leaf.",
        ],
        "recommended_actions": [
            "Retake the photo outdoors in soft daylight with one leaf filling most of the screen.",
            "Keep soil, hands, and busy crop backgrounds out of the edges if possible.",
            "If the crop looks sick in the field, confirm directly with your local agronomist.",
        ],
    },
}

CLASS_DISPLAY_NAMES = {
    "healthy": "Healthy Leaf",
    "yellow_rust": "Yellow Rust (Stripe Rust)",
    "septoria": "Septoria Leaf Blotch",
    "other_wheat_condition": "Other Stress / Pest",
}

SEVERITY_STAGES = [
    {
        "code": "Immune",
        "step": 0,
        "label": "None / Resistant",
        "plain_desc": "No yellow rust pustules visible on the leaf strip.",
        "tone": "green",
    },
    {
        "code": "R",
        "step": 1,
        "label": "Very Light",
        "plain_desc": "Tiny trace spots only; leaf resists strong rust spread.",
        "tone": "lime",
    },
    {
        "code": "MR",
        "step": 2,
        "label": "Mild",
        "plain_desc": "Light, limited rust flecks or short yellow-orange streaks.",
        "tone": "yellow",
    },
    {
        "code": "MR-MS",
        "step": 3,
        "label": "Moderate",
        "plain_desc": "Noticeable yellow rust patches spreading along leaf veins.",
        "tone": "amber",
    },
    {
        "code": "MS",
        "step": 4,
        "label": "High",
        "plain_desc": "Heavy stripe rust bands covering substantial green leaf area.",
        "tone": "orange",
    },
    {
        "code": "S",
        "step": 5,
        "label": "Severe",
        "plain_desc": "Dense rust stripes across most of the leaf — urgent field review needed.",
        "tone": "red",
    },
]

SAMPLE_PRESETS = [
    {
        "id": "healthy",
        "filename": "healthy.jpg",
        "title": "Healthy Leaf",
        "subtitle": "Clean green leaf",
        "source_note": "Close-up test sample",
    },
    {
        "id": "yellow_rust",
        "filename": "yellow_rust.jpg",
        "title": "Yellow Rust",
        "subtitle": "Orange-yellow stripes",
        "source_note": "Close-up test sample",
    },
    {
        "id": "septoria",
        "filename": "septoria.jpg",
        "title": "Septoria Spot",
        "subtitle": "Tan-brown leaf blotches",
        "source_note": "Close-up test sample",
    },
    {
        "id": "other_wheat_condition",
        "filename": "other_wheat_condition.jpg",
        "title": "Other Stress / Pest",
        "subtitle": "Aphids / non-rust stress",
        "source_note": "Close-up test sample",
    },
    {
        "id": "uncertain",
        "filename": "uncertain_leaf.jpg",
        "title": "Unclear Example",
        "subtitle": "Tests safety warning",
        "source_note": "Low-confidence test sample",
    },
    {
        "id": "field_leafw",
        "filename": "field_stripe_rust_ethiopia.jpg",
        "title": "Wide Field Photo",
        "subtitle": "Ethiopia field stripe rust",
        "source_note": "Wide background test sample",
    },
]
