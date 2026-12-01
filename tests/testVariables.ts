// User account variables
export type TestAccount = {
  forename: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  postcode: string;
  password: string;
};

// Build a new account with a unique email each time it's called
export function createTestAccount(): TestAccount {
  return {
    forename: 'John',
    surname: 'Test',
    email: `johntest${Date.now()}${Math.floor(Math.random() * 10000)}@example.com`,
    phone: '0123456789',
    address: '123 Town Street',
    postcode: 'BT12 AAA',
    password: 'TheBestPassword123!'
  };
}

export const testAccountVariables = createTestAccount();

// Product variables
export const productVariables = {
  nameOne: 'Bag of Marbles',
  priceOne: '£9.99',
  imageOne: 'Bag of Marbles',

  nameTwo: 'Monopoly',
  priceTwo: '£29.99',
  imageTwo: 'Monopoly'
}

// Products used by the details and basket tests
// These have plenty of stock so tests don't run out
export const inStockProduct = {
  id: 9,
  name: 'Monopoly',
  price: '£29.99',
  category: 'Board Games'
}

export const secondInStockProduct = {
  id: 10,
  name: 'Cluedo',
  price: '£24.99',
  category: 'Board Games'
}

export const outOfStockProduct = {
  id: 8,
  name: 'Lego Set D',
  price: '£99.99',
  category: 'Lego'
}

// Product categories shown in the category filter
export const categories = ['Board Games', 'Dolls', 'Lego', 'Toys'];
