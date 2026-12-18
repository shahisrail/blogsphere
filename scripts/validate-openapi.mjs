import parser from '@apidevtools/swagger-parser';
const spec = await parser.validate('../backend/public/docs/openapi.json');
const count = Object.values(spec.paths).reduce((total, operations) => total + Object.keys(operations).length, 0);
console.log(`Valid OpenAPI document: ${count} operations`);
