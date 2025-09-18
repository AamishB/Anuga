// Voice-based expense entry parser for Hindi/English text
// Extracts amount, category, and description from natural language

interface ParsedExpense {
  amount: number;
  category: string;
  description: string;
  confidence: number; // 0-1, how confident we are in the parsing
}

interface ExpenseKeywords {
  hindi: string[];
  english: string[];
  category: string;
}

export class VoiceExpenseParser {
  private categories: ExpenseKeywords[] = [
    {
      hindi: ['कपड़े', 'कपड़ा', 'कलोथस', 'ड्रेस', 'शर्ट', 'पैंट'],
      english: ['clothes', 'clothing', 'dress', 'shirt', 'pants', 'fabric'],
      category: 'Clothing'
    },
    {
      hindi: ['खाना', 'भोजन', 'खाने', 'रोटी', 'चावल', 'दाल', 'सब्जी'],
      english: ['food', 'meal', 'lunch', 'dinner', 'breakfast', 'restaurant'],
      category: 'Food'
    },
    {
      hindi: ['ट्रांसपोर्ट', 'गाड़ी', 'बस', 'ऑटो', 'पेट्रोल', 'डीजल'],
      english: ['transport', 'car', 'bus', 'auto', 'petrol', 'fuel', 'travel'],
      category: 'Transport'
    },
    {
      hindi: ['मेडिसिन', 'दवाई', 'दवा', 'डॉक्टर', 'अस्पताल'],
      english: ['medicine', 'doctor', 'hospital', 'medical', 'pharmacy'],
      category: 'Medical'
    },
    {
      hindi: ['बिजली', 'पानी', 'गैस', 'बिल', 'किराया', 'रेंट'],
      english: ['electricity', 'water', 'gas', 'bill', 'rent', 'utility'],
      category: 'Utilities'
    },
    {
      hindi: ['मनोरंजन', 'फिल्म', 'मूवी', 'गेम', 'पार्टी'],
      english: ['entertainment', 'movie', 'film', 'game', 'party', 'fun'],
      category: 'Entertainment'
    },
    {
      hindi: ['ऑफिस', 'व्यापार', 'बिजनेस', 'स्टेशनरी', 'कंप्यूटर'],
      english: ['office', 'business', 'stationery', 'computer', 'equipment'],
      category: 'Business'
    },
    {
      hindi: ['अन्य', 'मिसलेनियस', 'दूसरा'],
      english: ['other', 'miscellaneous', 'others', 'misc'],
      category: 'Other'
    }
  ];

  private amountPatterns = [
    // Hindi patterns
    /(\d+)\s*रुपए/gi,
    /(\d+)\s*रुपये/gi,
    /(\d+)\s*Rs/gi,
    /रुपए\s*(\d+)/gi,
    /रुपये\s*(\d+)/gi,
    // English patterns
    /Rs\.?\s*(\d+)/gi,
    /(\d+)\s*rupees?/gi,
    /₹\s*(\d+)/gi,
    // Pure numbers (when context suggests money)
    /\b(\d+)\b/g
  ];

  /**
   * Parse natural language text to extract expense details
   * Example: "आज 500 रुपए कपड़े के लिए खर्च" → {amount: 500, category: "Clothing", description: "कपड़े के लिए खर्च"}
   */
  parseExpense(text: string): ParsedExpense {
    const cleanText = text.toLowerCase().trim();
    
    // Extract amount
    const amount = this.extractAmount(cleanText);
    
    // Extract category
    const category = this.extractCategory(cleanText);
    
    // Create description (use original text, cleaned up)
    const description = this.generateDescription(text, category);
    
    // Calculate confidence based on successful extractions
    let confidence = 0;
    if (amount > 0) confidence += 0.5;
    if (category !== 'Other') confidence += 0.3;
    if (description.length > 0) confidence += 0.2;
    
    return {
      amount,
      category,
      description,
      confidence
    };
  }

  private extractAmount(text: string): number {
    for (const pattern of this.amountPatterns) {
      const matches = Array.from(text.matchAll(pattern));
      if (matches.length > 0) {
        const amountStr = matches[0][1];
        const amount = parseInt(amountStr);
        if (!isNaN(amount) && amount > 0) {
          return amount;
        }
      }
    }
    return 0;
  }

  private extractCategory(text: string): string {
    let bestMatch = { category: 'Other', score: 0 };
    
    for (const categoryData of this.categories) {
      let score = 0;
      
      // Check Hindi keywords
      for (const keyword of categoryData.hindi) {
        if (text.includes(keyword.toLowerCase())) {
          score += 2; // Hindi keywords get higher weight
        }
      }
      
      // Check English keywords
      for (const keyword of categoryData.english) {
        if (text.includes(keyword.toLowerCase())) {
          score += 1;
        }
      }
      
      if (score > bestMatch.score) {
        bestMatch = { category: categoryData.category, score };
      }
    }
    
    return bestMatch.category;
  }

  private generateDescription(originalText: string, category: string): string {
    // Clean up the original text to create a meaningful description
    let description = originalText.trim();
    
    // Remove common prefixes
    description = description
      .replace(/^(आज|today|मैंने|I|ने|have)\s*/i, '')
      .replace(/\s*(खर्च|spent|paid|लिया|किया)\s*$/i, '')
      .replace(/\s*(के लिए|for|में|on)\s*/i, ' ');
    
    // If description is too short or unclear, use category-based description
    if (description.length < 10 || description.match(/^\d+/)) {
      const categoryHindi: { [key: string]: string } = {
        'Clothing': 'कपड़ों की खरीदारी',
        'Food': 'खाने का खर्च',
        'Transport': 'यातायात का खर्च',
        'Medical': 'मेडिकल का खर्च',
        'Utilities': 'बिल का भुगतान',
        'Entertainment': 'मनोरंजन का खर्च',
        'Business': 'व्यापार का खर्च',
        'Other': 'अन्य खर्च'
      };
      description = categoryHindi[category] || 'खर्च';
    }
    
    return description;
  }

  /**
   * Get example phrases for testing
   */
  getExamplePhrases(): string[] {
    return [
      'आज 500 रुपए कपड़े के लिए खर्च',
      'Rs 200 खाने में लगे',
      '150 रुपये पेट्रोल में',
      'डॉक्टर को 1000 रुपए दिए',
      'बिजली का बिल 800 रुपये',
      'मूवी देखने में 300 रुपए',
      '50 rupees stationery के लिए',
      '₹ 250 other expenses'
    ];
  }

  /**
   * Validate parsed expense data
   */
  validateExpense(parsed: ParsedExpense): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (parsed.amount <= 0) {
      errors.push('राशि 0 से अधिक होनी चाहिए');
    }
    
    if (parsed.amount > 1000000) {
      errors.push('राशि बहुत अधिक है');
    }
    
    if (parsed.description.length < 2) {
      errors.push('विवरण बहुत छोटा है');
    }
    
    if (parsed.confidence < 0.3) {
      errors.push('पार्स करने में कम विश्वसनीयता');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default new VoiceExpenseParser();