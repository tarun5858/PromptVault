// Triggers a client-side download of prompts formatted as JSON

export const exportPromptsToJSON = (prompts) => {
    const exportData= {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        promptCount: prompts.length,
        prompts: prompts.map(({_id, title, description, category, tags, content, variables, isFavorite}) => ({
            title,
            description,
            category,
            tags,
            content,
            variables,
            isFavorite,
        })),
    }

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(exportData, null, 2)
    )}`;

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute(
        'download',
        `prompt_vault_backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

// reads and validates an uploaded JSON file

export const parseImportJSON = (file) => {
    return new Promise((resolve,reject) => {
        const reader = new FileReader();

        reader.onload = (event) => {
            try{
                const parsed = JSON.parse(event.target.result);
                const promptsArray = Array.isArray(parsed) ? parsed : parsed.prompts;

                if(!Array.isArray(promptsArray)){
                    return reject(new Error('Invalid backup format. Must contain an array of prompts.'))
                }

                // basic schema verifaction
                const validPrompts = promptsArray.filter(
                    (p) => p && typeof p.title === 'string' && typeof p.content === 'string'
                )

                if(validPrompts.length === 0){
                    return reject(new Error('No valid prompts found in the imported file.'))
                }
                resolve(validPrompts);
            }catch(err){
                reject(new Error('Failed to parse JSON file. Ensure it is valid JSON.'))
            }
        };

        reader.onerror = () => reject(new Error('Error reading backup file.'));
        reader.readAsText(file); 
    })
}