// https://internal-services.dev.docusign.net/admi-devtools/v1/model-tools

const { ModelManager, ModelFile } = require('@accordproject/concerto-core');
import { Printer } from '@accordproject/concerto-cto';
import * as fs from 'fs';

try {
  // create the model manager, used to manage a consistent set of
  // related models
  const mm = new ModelManager();

  // defines the namespace for the Concerto metamodel
  // the metamodel is here: https://github.com/accordproject/concerto/blob/main/packages/concerto-metamodel/lib/metamodel.cto
  const MM = 'concerto.metamodel@1.0.0';

  // 2. Load your JSON files
    // Make sure these paths are correct for your project structure
    const contractJson = JSON.parse(fs.readFileSync('./concerto/contract.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const supplierJson = JSON.parse(fs.readFileSync('./concerto/supplier.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const requisitionJson = JSON.parse(fs.readFileSync('./concerto/requisition.json', 'utf8').replace(/:\s*undefined/g, ': null'));
    const customFieldJson = JSON.parse(fs.readFileSync('./concerto/customField.json', 'utf8').replace(/:\s*undefined/g, ': null'));

  const modelAst = {
    $class: `${MM}.Model`,
    namespace: 'test@1.0.0',
    declarations: [
      // {
      //   $class: `${MM}.ConceptDeclaration`,
      //   name: 'Address',
      //   properties: [
      //     { $class: `${MM}.StringProperty`, name: 'street' },
      //     { $class: `${MM}.StringProperty`, name: 'city' },
      //     { $class: `${MM}.StringProperty`, name: 'zip', isOptional: true },
      //   ],
      // },
      customFieldJson,
      contractJson,
      supplierJson,
      requisitionJson,
    ],
  };


    fs.writeFileSync(`./concerto/ast_model.cto`, modelAst.toString());

  // // validates the JSON model
  // const modelFile = new ModelFile(mm, modelAst);

  // // adds the model to the model manager
  // // and checks consistency
  // mm.addModelFile(modelFile);

  // // we can now retrieve a type from the model manager
  // // const addressType = mm.getType('test@1.0.0.Address');
  // // console.log(addressType.toString());

  // const customField = mm.getType('test@1.0.0.ContractCustomField');
  // console.log(customField.toString());

  // // const ctoContent = mm.writeModelsToFileSystem('./concerto/generated_model.cto')
  // //disable any eslint rule for the next line
  // // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // mm.getModels().forEach( (model: any) => {
  //   console.log('Model Namespace: ', model.toString());
  //   // fs.writeFileSync(`./concerto/${model.getNamespace().replace('@', '_')}_model.cto`, model.toString());
  // });
  // mm.getModelFiles().forEach((mf: any) => {
  //   // const ctoContent = Printer.toCTO(mf);
  //   console.log('--- GENERATED CONCERTO MODEL ---');
  //   console.log(mf);
  //   mf.toString();
  //     // fs.writeFileSync('./concerto/generated_model.cto', ctoContent);

  //   // save to file
  //   fs.writeFileSync(`./concerto/${mf.getNamespace().replace('@', '_')}_model.cto`, mf.toString());
  // })
  // // fs.writeFileSync('./concerto/generated_model.cto', ctoContent);
} catch (err) {
  console.log(err);
}
