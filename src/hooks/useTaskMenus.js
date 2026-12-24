import { useCallback, useEffect, useRef, useState } from 'react';
import {
    DEFAULT_NATURE_OPTIONS,
    DEFAULT_PRIORITY_OPTIONS,
    DEFAULT_ROUTINE_CATEGORIES
} from '../features/dashboard/taskModel';
import { DEFAULT_SUBJECTS } from '../utils/subjects';
import { readArray, STORAGE_KEYS, subscribeStorage, writeJson } from '../utils/focusStorage';

const slugify = (value) => String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const readSubjects = () => readArray(STORAGE_KEYS.SUBJECTS, DEFAULT_SUBJECTS)
    .map((item) => (typeof item === 'string' ? item.trim() : item?.label || item?.name || ''))
    .filter(Boolean);

const readRoutineCategories = () =>
    readArray(STORAGE_KEYS.ROUTINE_CATEGORIES, DEFAULT_ROUTINE_CATEGORIES).filter(
        (item) => typeof item === 'string' && item.trim()
    );

const readOptions = (key, fallback) => {
    const options = readArray(key, fallback).map((item) => {
        if (typeof item === 'string') {
            const value = slugify(item);
            return value ? { label: item, value } : null;
        }
        return item?.value
            ? { ...item, label: item.label || item.value }
            : null;
    })
    .filter(Boolean);
    return options.length ? options : fallback;
};

const useStoredArraySetter = (key, setState, value) => {
    const valueRef = useRef(value);
    valueRef.current = value;

    return useCallback((nextValue) => {
        const next = typeof nextValue === 'function' ? nextValue(valueRef.current) : nextValue;
        valueRef.current = next;
        setState(next);
        writeJson(key, next);
    }, [key, setState]);
};

export default function useTaskMenus() {
    const [subjects, setSubjects] = useState(() => {
        const saved = readSubjects();
        return saved.length ? saved : DEFAULT_SUBJECTS;
    });
    const [natures, setNatures] = useState(() =>
        readOptions(STORAGE_KEYS.NATURES, DEFAULT_NATURE_OPTIONS)
    );
    const [priorities, setPriorities] = useState(() =>
        readOptions(STORAGE_KEYS.PRIORITIES, DEFAULT_PRIORITY_OPTIONS)
    );
    const [routineCategories, setRoutineCategories] = useState(() => {
        const saved = readRoutineCategories();
        return saved.length ? saved : DEFAULT_ROUTINE_CATEGORIES;
    });

    const updateSubjects = useStoredArraySetter(STORAGE_KEYS.SUBJECTS, setSubjects, subjects);
    const updateNatures = useStoredArraySetter(STORAGE_KEYS.NATURES, setNatures, natures);
    const updatePriorities = useStoredArraySetter(STORAGE_KEYS.PRIORITIES, setPriorities, priorities);
    const updateRoutineCategories = useStoredArraySetter(
        STORAGE_KEYS.ROUTINE_CATEGORIES,
        setRoutineCategories,
        routineCategories
    );

    const syncTaskMenus = useCallback(() => {
        const nextSubjects = readSubjects();
        const nextNatures = readOptions(STORAGE_KEYS.NATURES, DEFAULT_NATURE_OPTIONS);
        const nextPriorities = readOptions(STORAGE_KEYS.PRIORITIES, DEFAULT_PRIORITY_OPTIONS);
        const nextRoutineCategories = readRoutineCategories();
        setSubjects(nextSubjects.length ? nextSubjects : DEFAULT_SUBJECTS);
        setNatures(nextNatures);
        setPriorities(nextPriorities);
        setRoutineCategories(nextRoutineCategories.length ? nextRoutineCategories : DEFAULT_ROUTINE_CATEGORIES);
    }, []);

    useEffect(() => {
        syncTaskMenus();
        return subscribeStorage(
            [
                STORAGE_KEYS.SUBJECTS,
                STORAGE_KEYS.NATURES,
                STORAGE_KEYS.PRIORITIES,
                STORAGE_KEYS.ROUTINE_CATEGORIES
            ],
            syncTaskMenus
        );
    }, [syncTaskMenus]);

    return {
        subjects,
        setSubjects: updateSubjects,
        natures,
        setNatures: updateNatures,
        priorities,
        setPriorities: updatePriorities,
        routineCategories,
        setRoutineCategories: updateRoutineCategories
    };
}
