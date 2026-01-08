import { ModelManager, Printer } from '@accordproject/concerto-core';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Converts a Metamodel JSON object into a Concerto (.cto) string
 * @param {any} metamodel - The Metamodel JSON object
 * @returns {string} The formatted .cto string
 */
function convertMetamodelToCto(metamodel: any): string {
    try {
        // 1. Initialize the Model Manager
        const modelManager = new ModelManager();

        // 2. Load the metamodel into the manager
        // Note: The input must be a valid 'Model' object ($class: concerto.metamodel@1.0.0.Model)
        // If you are passing a 'ConceptDeclaration', wrap it in a Model object first.
        const model = modelManager.fromMetamodel(metamodel);

        // 3. Use the Printer to generate the text
        return Printer.toCTO(model);
    } catch (error) {
        if (error instanceof Error) {
            return 'Error converting model: ' + error.message;
        }
        return 'An unknown error occurred during conversion.';
    }
}

// --- EXAMPLE USAGE ---

// Construct the absolute path to the input file
const inputFilePath = path.resolve(__dirname, './mm_1.json');
const outputFilePath = path.resolve(__dirname, './model.cto');


// Load your files (ensure they are valid JSON)
try {
    const rawData = fs.readFileSync(inputFilePath, 'utf8');
    const metamodelJson = JSON.parse(rawData);

    const ctoResult = convertMetamodelToCto(metamodelJson);

    console.log('--- GENERATED CONCERTO MODEL ---');
    console.log(ctoResult);

    // Save to file
    fs.writeFileSync(outputFilePath, ctoResult);
    console.log(`Model saved to ${outputFilePath}`);
} catch (error) {
    if (error instanceof Error) {
        console.error('Error processing file:', error.message);
    } else {
        console.error('An unknown error occurred:', error);
    }
}
