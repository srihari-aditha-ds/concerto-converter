import { ModelManager, Model } from '@accordproject/concerto-core';
import { Printer } from '@accordproject/concerto-cto';
import * as fs from 'fs';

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
function createModelWrapper(declarations: MetamodelDeclaration[], namespace = 'com.coupa.api'): any {
  return {
    $class: 'concerto.metamodel@1.0.0.Model',
    namespace: namespace,
    declarations: declarations,
    imports: [],
    decorators: []
  };
}

/**
 * Main function to perform conversion
 */
async function convert() {
  try {
    const modelManager = new ModelManager();

    // 1. Load your JSON files
    // Make sure these paths are correct for your project structure
    const contractJson = JSON.parse(fs.readFileSync('./contract.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const supplierJson = JSON.parse(fs.readFileSync('./supplier.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const requisitionJson = JSON.parse(fs.readFileSync('./requisition.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const customFieldJson = JSON.parse(fs.readFileSync('./customField.json', 'utf8').replace(/:\s*undefined/g, ': null'));

    // 2. Combine all declarations into one array
    const allDeclarations = [
      contractJson,
      supplierJson,
      requisitionJson,
      customFieldJson
    ];

    // 3. Wrap them in the metamodel 'Model' structure
    // This is required so the Printer knows the namespace and version
    const metamodel = createModelWrapper(allDeclarations);

// 3. SUCCESSFUL PATH: Use the Model class to factory the JSON
    // The Manager accepts Model instances via addModelFile
    const modelInstance = Model.fromMetamodel(metamodel);
    modelManager.addModelFile(modelInstance);

    // 5. Generate the CTO text
    const ctoContent = Printer.toCTO(modelManager);

    // 6. Output result
    console.log('Successfully generated Concerto Model:');
    console.log('---------------------------------------');
    console.log(ctoContent);

    fs.writeFileSync('./generated_model.cto', ctoContent);

  } catch (error) {
    console.error('Conversion Failed:');
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

convert();
