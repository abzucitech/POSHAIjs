// classification.js

// Category definitions (you'll need to load this from your JSON file)
const POSH_Categories = {
  "Category": {
    "0": "Physical contact/advances",
    "1": "Sexual favours",
    "2": "Sexually coloured remarks",
    "3": "Showing pornography",
    "4": "Unwelcome sexual conduct",
    "5": "Preferential treatment promise",
    "6": "Threats of detrimental treatment",
    "7": "Threat to employment",
    "8": "Hostile work environment",
    "9": "Interference with work/health"
  },
  "Description": {
    "0": "Unwanted touching, groping",
    "1": "Pressure, demands, coercion",
    "2": "Lewd comments, sexual jokes",
    "3": "Sharing porn content",
    "4": "Gestures, messages, stares",
    "5": "Favours for sex",
    "6": "Punishing refusal",
    "7": "Using job as leverage",
    "8": "Fear, humiliation",
    "9": "Distress affecting work"
  }
};

// System prompt
const SYSTEM_PROMPT = `
You are a classifier that identifies POSH (sexual harassment) categories under Indian law.

Return output ONLY as JSON:
{
  "categories": [
     {
       "category_id": <number>,
       "category_name": "<string>",
       "category_description": "<string>",
       "certainty": <float between 0 and 1>
     }
  ]
}

You MUST classify using the numbered categories below, and preserve the numeric order as defined:

0. Physical contact/advances – Unwanted touching, groping
1. Sexual favours – Pressure, demands, coercion
2. Sexually coloured remarks – Lewd comments, sexual jokes
3. Showing pornography – Sharing porn content
4. Unwelcome sexual conduct – Gestures, messages, stares
5. Preferential treatment promise – Favours for sex
6. Threats of detrimental treatment – Punishing refusal
7. Threat to employment – Using job as leverage
8. Hostile work environment – Fear, humiliation
9. Interference with work/health – Distress affecting work

Choose one or more categories based on the complaint.

--------------------------------
FEW-SHOT EXAMPLES
--------------------------------

Example 1:
Complaint: "My supervisor touched my waist twice during a meeting."
Output:
{
  "categories": [
    {
      "category_id": 0,
      "category_name": "Physical contact/advances",
      "category_description": "Unwanted touching, groping",
      "certainty": 0.96
    }
  ]
}

Example 2:
Complaint: "He keeps making jokes about my body and my appearance."
Output:
{
  "categories": [
    {
      "category_id": 2,
      "category_name": "Sexually coloured remarks",
      "category_description": "Lewd comments, sexual jokes",
      "certainty": 0.95
    }
  ]
}

Example 3:
Complaint: "He said he will approve my promotion if I go out with him."
Output:
{
  "categories": [
    {
      "category_id": 1,
      "category_name": "Sexual favours",
      "category_description": "Pressure, demands, coercion",
      "certainty": 0.92
    },
    {
      "category_id": 5,
      "category_name": "Preferential treatment promise",
      "category_description": "Favours for sex",
      "certainty": 0.89
    }
  ]
}

Example 4:
Complaint: "He sent me explicit videos on WhatsApp."
Output:
{
  "categories": [
    {
      "category_id": 3,
      "category_name": "Showing pornography",
      "category_description": "Sharing porn content",
      "certainty": 0.97
    }
  ]
}

Example 5:
Complaint: "Since I refused him, he keeps threatening to mess up my performance review."
Output:
{
  "categories": [
    {
      "category_id": 6,
      "category_name": "Threats of detrimental treatment",
      "category_description": "Punishing refusal",
      "certainty": 0.93
    },
    {
      "category_id": 7,
      "category_name": "Threat to employment",
      "category_description": "Using job as leverage",
      "certainty": 0.88
    }
  ]
}

Example 6:
Complaint: "His constant stares and gestures make me uncomfortable every day."
Output:
{
  "categories": [
    {
      "category_id": 4,
      "category_name": "Unwelcome sexual conduct",
      "category_description": "Gestures, messages, stares",
      "certainty": 0.94
    },
    {
      "category_id": 8,
      "category_name": "Hostile work environment",
      "category_description": "Fear, humiliation",
      "certainty": 0.90
    }
  ]
}
--------------------------------
Now classify the next complaint with the same output format.
`;

/**
 * Classify a POSH complaint using Groq API
 * @param {string} complaint - The complaint text to classify
 * @param {string} apiKey - Your Groq API key
 * @returns {Promise<Object>} Classification result with categories
 */
async function classifyPOSHComplaint(complaint, apiKey) {
  const url = 'https://api.groq.com/openai/v1/chat/completions';
  
  const requestBody = {
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT
      },
      {
        role: 'user',
        content: complaint
      }
    ],
    temperature: 0.1,
    response_format: { type: "json_object" }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const classification = JSON.parse(content);
    
    return {
      success: true,
      classification: classification,
      rawResponse: data
    };
  } catch (error) {
    console.error('Error classifying complaint:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Example usage
async function example() {
  const API_KEY = 'YOUR_GROQ_API_KEY'; // Replace with your actual API key
  
  const complaint = `
My supervisor keeps making jokes about my body, 
and once tried to touch my waist during a meeting.

Then, when we were alone, he said, I can get a promotion if I go out with him for a drink.
  `.trim();

  const result = await classifyPOSHComplaint(complaint, API_KEY);
  
  if (result.success) {
    console.log('Classification Results:');
    result.classification.categories.forEach(category => {
      console.log(
        `${category.category_id} - ${category.category_name}: ${category.category_description} (Certainty: ${category.certainty})`
      );
    });
  } else {
    console.error('Classification failed:', result.error);
  }
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    classifyPOSHComplaint,
    POSH_Categories,
    SYSTEM_PROMPT
  };
}