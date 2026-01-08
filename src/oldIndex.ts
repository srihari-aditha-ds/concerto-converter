import { ModelManager, ModelFile } from '@accordproject/concerto-core';
import { Printer } from '@accordproject/concerto-cto';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Interface representing a simplified structure of your input JSONs
 */
interface MetamodelDeclaration {
  $class: string;
  name: string;
  [key: string]: any;
}

/**
 * Wraps multiple ConceptDeclarations into a single valid Metamodel Model
 */
function createModelWrapper(declarations: MetamodelDeclaration[]): any {
  return {
    $class: 'concerto.metamodel@1.0.0.Model',
    namespace: 'test@1.0.0',
    declarations: declarations,
    imports: [],
    decorators: [],
  };
}

/**
 * Converts a Metamodel JSON object into a Concerto (.cto) string
 * @param {any} metamodel - The Metamodel JSON object
 * @returns {string} The formatted .cto string
 */
function convertMetamodelToCto(): string {
  try {
    // 1. Initialize the Model Manager
    const modelManager = new ModelManager();

    // 2. Load your JSON files
    // Make sure these paths are correct for your project structure
    // const contractJson = JSON.parse(fs.readFileSync('./concerto/contract.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    // const supplierJson = JSON.parse(fs.readFileSync('./concerto/supplier.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    // const requisitionJson = JSON.parse(fs.readFileSync('./concerto/requisition.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const customFieldJson = JSON.parse(fs.readFileSync('./concerto/customField.json', 'utf8').replace(/:\s*undefined/g, ': null'));

    // 2. Combine all declarations into one array
    const allDeclarations = [customFieldJson];
    const MM = 'concerto.metamodel@1.0.0';

    // 3. Wrap them in the metamodel 'Model' structure
    // This is required so the Printer knows the namespace and version
    // const metamodel = createModelWrapper(allDeclarations);
    const modelAst = {
      $class: `${MM}.Model`,
      namespace: 'com.coupa.api',
      declarations: [
        {
          $class: `${MM}.ConceptDeclaration`,
          name: 'Address',
          properties: [
            { $class: `${MM}.StringProperty`, name: 'street' },
            { $class: `${MM}.StringProperty`, name: 'city' },
            { $class: `${MM}.StringProperty`, name: 'zip', isOptional: true },
          ],
        },
      ],
    };

    // // 3. SUCCESSFUL PATH: Use the Model class to factory the JSON
    // // The Manager accepts Model instances via addModelFile
    // const modelInstance = Model.fromMetamodel(metamodel);
    // const modelFile = modelManager.getFactory().newModelFile(metamodelJson);
    // modelManager.addModelFile(modelInstance);
    // modelManager.addModelIndex(metamodel);

    // validates the JSON model
    const modelFile = new ModelFile(modelManager, modelAst);
    modelManager.addModelFile(modelFile);

    // we can now retrieve a type from the model manager
    const addressType = modelManager.getType('com.coupa.api.Address');
    console.log(addressType.toString());
    // 5. Generate the CTO text
    const ctoContent = Printer.toCTO(modelManager);

    // 6. Output result
    console.log('Successfully generated Concerto Model:');
    console.log('---------------------------------------');
    console.log(ctoContent);

    return ctoContent;
  } catch (error) {
    if (error instanceof Error) {
      return 'Error converting model: ' + error.message;
    }
    return 'An unknown error occurred during conversion.';
  }
}

// --- USAGE ---

// // The script expects the input file path as a command-line argument.
// if (process.argv.length < 3) {
//   console.error('Usage: ts-node src/index.ts <path-to-metamodel.json>');
//   process.exit(1);
// }

// const inputFilePath = path.resolve(process.argv[2]);
// const outputFilePath = path.join(path.dirname(inputFilePath), 'model.cto');

try {
  console.log(`Starting conversion...`);
  // const rawData = fs.readFileSync(inputFilePath, 'utf8');
  // const metamodelJson = JSON.parse(rawData);

  const ctoResult = convertMetamodelToCto();

  if (ctoResult.startsWith('Error')) {
    console.error(ctoResult);
    process.exit(1);
  }

  console.log('--- GENERATED CONCERTO MODEL ---');
  console.log(ctoResult);

  // Save to file
  fs.writeFileSync('./concerto/generated_model.cto', ctoResult);
  console.log(`✅ Concerto model saved to: ./concerto/generated_model.cto`);
} catch (error) {
  if (error instanceof Error) {
    console.error('Error processing file:', error.message);
  } else {
    console.error('An unknown error occurred:', error);
  }
  process.exit(1);
}
