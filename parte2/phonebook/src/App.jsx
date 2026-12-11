import { useState, useEffect } from 'react'
import personsService from './services/persons'
import './index.css'

const Filter = ({ filter, handleFilterChange }) => {
    return (
        <div>filter shown with <input value={filter} onChange={handleFilterChange} /></div>
    )
}

const PersonForm = ({onSubmitForm, name, onNameChange, number, onNumberChange}) => {
    return (
        <div>
            <form onSubmit={onSubmitForm}>
                <div>
                    name: <input value={name} onChange={onNameChange}/>
                </div>
                <div>
                    number: <input value={number} onChange={onNumberChange}/>
                </div>
                <button type="submit">add</button>
            </form>
        </div>
    )
}

const Persons = ({ persons, handleDeletePerson }) => {
    if(persons.length > 0){
        return (
            <div>
                {persons.map(person => <Contact key={person.id} person={person} handleDelete={() => handleDeletePerson(person.id)}/>)}
            </div>
        )
    } else {
        return (
            <p>not found</p>
        )
    }
}

const Contact = ({ person, handleDelete }) => {
    return (
        <div>
            <span>{person.name} {person.number}</span> <button onClick={handleDelete}>delete</button>
        </div>
    )
}

const Notification = ({ message }) => {
    if(message === null) {
        return null
    }
    return (
        <div className='message successful__message'>{message}</div>
    )
}

const ErrorNotification = ({ message }) => {
    if(message === null) {
        return null
    }
    return (
        <div className='message error__message'>{message}</div>
    )
}

const App = () => {
    const [ persons, setPersons ] = useState([])
    const [ newName, setNewName ] = useState('')
    const [ newNumber, setNewNumber ] = useState('')
    const [ filter, setFilter ] = useState('')
    const [ message, setMessage ] = useState(null)
    const [ errorMessage, setErrorMessage ] = useState(null)

    useEffect(() => {
        personsService.getAll().then(data => {
            console.log('datos traidos del servidor')
            setPersons(data)
        })
    }, [])

    const handleNameChange = (event) => setNewName(event.target.value)

    const handleNumberChange = event => setNewNumber(event.target.value)

    const handleFilterChange = event => setFilter(event.target.value)
    
    const addPerson = (event) => {
        event.preventDefault()
        const newPerson = {name: newName, number: newNumber}
        const repeated = persons.some(person => person.name.toLowerCase() === newName.toLowerCase())

        if(repeated) { //si hay uno repetido
            if(window.confirm(`${newPerson.name} is already added to phonebook, replace the old number with a new one?`)) {
                const findPerson = persons.find(person => person.name.toLowerCase() === newName.toLocaleLowerCase())
                console.log('aceptaste la accion de actualizar contacto')
                personsService.updatePerson(findPerson.id, newPerson).then(data => {
                    setPersons(persons.map(person => person.id === findPerson.id ? data : person))
                    setMessage(`updated ${data.name}`)
                    setTimeout(() => setMessage(null), 5000)
                    setNewName('')
                    setNewNumber('')
                }).catch(error => {
                    setErrorMessage(error.response.data.error)
                    setTimeout(() => setErrorMessage(null), 5000)
                })
            } 
        } else {
            personsService.create(newPerson)
            .then(personCreated => {
                setPersons(persons.concat(personCreated))
                setMessage(`Added ${personCreated.name}`)
                setTimeout(() => setMessage(null), 5000)
                setNewName('')
                setNewNumber('')
            }).catch(error => {
                console.log(error.response.data.error)
                setErrorMessage(error.response.data.error)
                setTimeout(() => setErrorMessage(null), 5000)
            })
        }
    }

    const contactToShow = persons.filter(person => person.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()))
    
    const handleDeletePerson = (id) => {
        const finedPerson = persons.find(p => p.id === id)
        if(window.confirm(`Delete ${finedPerson.name} ?`)) {
            personsService.deletePerson(id).then(dataDeleted => { 
                setPersons(persons.filter(person => person.id !== id))
                console.log(dataDeleted)
                alert(`se elimino correctamente a ${finedPerson.name}`)

            }).catch(error => {
                setErrorMessage(`Information of ${findPerson.name} has already removed from server`)
                setTimeout(() => setErrorMessage(null), 5000)
            })
        }
    }

    return (
        <div>
            <h2>Phonebook</h2>
            <Notification message={message} />
            <ErrorNotification message={errorMessage} />
            <Filter filter={filter} handleFilterChange={handleFilterChange} />
            <h3>add a new</h3>
            <PersonForm onSubmitForm={addPerson} name={newName} onNameChange={handleNameChange} number={newNumber} onNumberChange={handleNumberChange}/>
            <h3>numbers</h3>
            <Persons persons={contactToShow} handleDeletePerson={handleDeletePerson}/>
        </div>
    )
}

export default App