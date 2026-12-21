// Flashcards store flat definitions but WordCard expects meaning groups.
export const groupDefinitionsByPartOfSpeech = (definitions) =>
  definitions.reduce((groups, definition) => {
    const partOfSpeech = definition.partOfSpeech || "uncategorised";
    const existingGroup = groups.find(
      (group) => group.partOfSpeech === partOfSpeech,
    );

    if (existingGroup) {
      existingGroup.definitions.push(definition);
    } else {
      groups.push({
        partOfSpeech,
        definitions: [definition],
      });
    }

    return groups;
  }, []);
