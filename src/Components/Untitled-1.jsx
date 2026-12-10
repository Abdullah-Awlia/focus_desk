{
    uniPriorities.map(prio => (
        <button
            key={prio.value}
            type="button"
            className={`filter-dropdown-pill ${filterPriority === prio.value ? 'active' : ''}`}
            onClick={() => {
                setFilterPriority(prio.value);
                setHoveredFilterMenu(null);
            }}
        >
            <span className={`priority-tag ${getPriorityTagClass(prio.value)}`}>
                {prio.label}
            </span>
        </button>
    ))
}
{
    uniNatures.map(option => {
        const IconComp = getNatureIcon(option.iconName);
        return (
            <button
                key={option.value}
                type="button"
                className={`filter-dropdown-pill ${filterNature === option.value ? 'active' : ''}`}
                onClick={() => {
                    setFilterNature(option.value);
                    setHoveredFilterMenu(null);
                }}
            >
                <IconComp size={13} />
                <span>{option.label}</span>
            </button>
        );
    })
}
{
    uniPriorities.map(opt => (
        <button
            key={opt.value}
            type="button"
            className={`uni-quick-popover-item ${editUniDraft.priority === opt.value ? 'active' : ''}`}
            onClick={() => {
                setEditUniDraft(prev => ({ ...prev, priority: opt.value }));
                setOpenEditPicker(null);
            }}
        >
            <span>{opt.label}</span>
        </button>
    ))
}