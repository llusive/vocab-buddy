export default function WordCard({
  word,
  phonetic,
  meanings,
  action
}) {
  return (
    <article className="space-y-3 overflow-wrap-anywhere text-left">
      {word && <h2 className="text-xl font-semibold">{word}</h2>}
      {phonetic && (
        <p className="text-gray-500 dark:text-gray-400">
          {phonetic}
        </p>
      )}
      {meanings.map((meaning, meaningIndex) => (
        <section key={`${meaning.partOfSpeech}-${meaningIndex}`}>
          {meaning.partOfSpeech && (
            <h3 className="font-semibold capitalize">
              {meaning.partOfSpeech}
            </h3>
          )}
          <ol className="list-decimal space-y-1 pl-5">
            {meaning.definitions.map((definition, definitionIndex) => (
              <li key={definition._id || definitionIndex}>
                {definition.definition}
              </li>
            ))}
          </ol>
        </section>
      ))}
      {action}
    </article>
  );
}
