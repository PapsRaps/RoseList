import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import {
  restrictToVerticalAxis,
  restrictToParentElement,
} from '@dnd-kit/modifiers';

import Button from '../common/Button';
import Icon from '../common/Icon';
import ListProgress from '../common/ListProgress';
import QuickAddRow from '../common/QuickAddRow';
import SegmentedToggle from '../common/SegmentedToggle';
import SelectDropdown from '../common/SelectDropdown';
import ListItem from './ListItem';
import './ListContent.css';

const PRIORITY_RANK = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const CREATED_SORT_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
];

const DUE_SORT_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'earliest', label: 'Earliest First' },
  { value: 'latest', label: 'Latest First' },
];

const PRIORITY_SORT_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'highest', label: 'Highest First' },
  { value: 'lowest', label: 'Lowest First' },
];

function getItemTimestamp(value) {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

export default function ListContent({
  list,
  onAddItem,
  onQuickAdd,
  onToggleItem,
  onEditItem,
  onDeleteItem,
  onReorderItems,
}) {
  const normalizedType = String(list?.type || 'CHECK').toUpperCase();
  const isTodo = normalizedType === 'TODO';
  const isGeneral = normalizedType === 'GENERAL';
  const isCheck = normalizedType === 'CHECK';

  const [filter, setFilter] = useState('all');
  const [createdSort, setCreatedSort] = useState('none');
  const [dueSort, setDueSort] = useState('none');
  const [prioritySort, setPrioritySort] = useState('none');
  const [appliedSort, setAppliedSort] = useState({
    created: 'none',
    due: 'none',
    priority: 'none',
  });

  const rowRefs = useRef(new Map());
  const pendingFlipRef = useRef(null);

  useEffect(() => {
    setFilter('all');
    setCreatedSort('none');
    setDueSort('none');
    setPrioritySort('none');
    setAppliedSort({ created: 'none', due: 'none', priority: 'none' });
    pendingFlipRef.current = null;
  }, [list?.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const items = list?.items || [];

  const displayItems = useMemo(() => {
    if (!isTodo) return items;

    const { created, due, priority } = appliedSort;
    if (created === 'none' && due === 'none' && priority === 'none') {
      return items;
    }

    return items
      .map((item, index) => ({ item, index }))
      .sort((a, b) => {
        if (created !== 'none') {
          const createdA = getItemTimestamp(a.item.created_at ?? a.item.createdAt);
          const createdB = getItemTimestamp(b.item.created_at ?? b.item.createdAt);

          if (createdA !== createdB) {
            if (createdA === null) return 1;
            if (createdB === null) return -1;
            return created === 'newest'
              ? createdB - createdA
              : createdA - createdB;
          }
        }

        if (due !== 'none') {
          const dueA = getItemTimestamp(a.item.due_date ?? a.item.dueDate);
          const dueB = getItemTimestamp(b.item.due_date ?? b.item.dueDate);

          if (dueA !== dueB) {
            if (dueA === null) return 1;
            if (dueB === null) return -1;
            return due === 'earliest' ? dueA - dueB : dueB - dueA;
          }
        }

        if (priority !== 'none') {
          const rankA =
            PRIORITY_RANK[String(a.item.priority || '').toUpperCase()] || 0;
          const rankB =
            PRIORITY_RANK[String(b.item.priority || '').toUpperCase()] || 0;

          if (rankA !== rankB) {
            if (rankA === 0) return 1;
            if (rankB === 0) return -1;
            return priority === 'highest' ? rankB - rankA : rankA - rankB;
          }
        }

        const posA = a.item.position ?? a.index;
        const posB = b.item.position ?? b.index;
        return posA - posB;
      })
      .map((entry) => entry.item);
  }, [isTodo, items, appliedSort]);

  useLayoutEffect(() => {
    const firstTops = pendingFlipRef.current;
    if (!firstTops) return;

    pendingFlipRef.current = null;

    firstTops.forEach((firstTop, id) => {
      const el = rowRefs.current.get(id);
      if (!el) return;

      const lastTop = el.getBoundingClientRect().top;
      const dy = firstTop - lastTop;

      if (Math.abs(dy) > 0.5) {
        el.style.transition = 'none';
        el.style.transform = `translateY(${dy}px)`;
        el.getBoundingClientRect();
        requestAnimationFrame(() => {
          el.style.transition =
            'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
          el.style.transform = '';
        });
      }
    });
  }, [displayItems]);

  if (!list) return null;

  const progressItems = items.map((item) => ({
    ...item,
    completed: Boolean(item.is_completed ?? item.completed ?? item.checked),
  }));

  const filterOptions = isTodo
    ? [
        { label: 'All', value: 'all', onClick: () => setFilter('all') },
        { label: 'Active', value: 'active', onClick: () => setFilter('active') },
        { label: 'Completed', value: 'completed', onClick: () => setFilter('completed') },
      ]
    : isCheck
    ? [
        { label: 'All', value: 'all', onClick: () => setFilter('all') },
        { label: 'Checked', value: 'checked', onClick: () => setFilter('checked') },
        { label: 'Unchecked', value: 'unchecked', onClick: () => setFilter('unchecked') },
      ]
    : [];

  const filteredItems = displayItems.filter((item) => {
    if (isGeneral) return true;
    const isCompleted = Boolean(item.is_completed ?? item.completed ?? item.checked);

    if (filter === 'active' || filter === 'unchecked') return !isCompleted;
    if (filter === 'completed' || filter === 'checked') return isCompleted;
    return true;
  });

  const canDrag = isGeneral || (isCheck && filter === 'all');

  const handleDragEnd = (event) => {
    if (!canDrag) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(items, oldIndex, newIndex);
    onReorderItems?.(
      list.id,
      reordered.map((item) => item.id)
    );
  };

  const handleApplySort = () => {
    if (!isTodo) return;

    const firstTops = new Map();
    rowRefs.current.forEach((el, id) => {
      if (el) {
        firstTops.set(id, el.getBoundingClientRect().top);
      }
    });

    pendingFlipRef.current = firstTops;
    setAppliedSort({
      created: createdSort,
      due: dueSort,
      priority: prioritySort,
    });
  };

  const registerRowRef = (id, el) => {
    if (el) {
      rowRefs.current.set(id, el);
    } else {
      rowRefs.current.delete(id);
    }
  };

  const renderItemsList = () => (
    <ul className="rl-items-list" aria-label={`${list.name} items`}>
      {filteredItems.map((item) => (
        <ListItem
          key={item.id}
          item={item}
          listType={normalizedType}
          isDraggable={canDrag}
          rowRef={isTodo ? (el) => registerRowRef(item.id, el) : undefined}
          onToggle={onToggleItem}
          onEdit={onEditItem}
          onDelete={onDeleteItem}
        />
      ))}
    </ul>
  );

  return (
    <section className="rl-list-section" aria-labelledby="active-list-title">
      <div className="rl-list-header">
        <div className="rl-list-header__text">
          <h1 id="active-list-title" className="rl-editorial-title">
            {list.name}
          </h1>
          {list.description && (
            <p className="rl-lead-text">{list.description}</p>
          )}
        </div>

        <ListProgress
          listItems={progressItems}
          listType={normalizedType.toLowerCase()}
        />
      </div>

      <div className="rl-rosette-divider" aria-hidden="true">
        <span className="rl-rosette-divider__icon">
          <Icon name="custom-rosette" size={14} />
        </span>
      </div>

      <div className="rl-list-controls">
        <div className="rl-list-toolbar">
          {filterOptions.length > 0 && (
            <SegmentedToggle
              ariaLabel={isTodo ? 'Filter tasks' : 'Filter checklist items'}
              activeValue={filter}
              options={filterOptions}
            />
          )}

          <Button
            variant="primary"
            label="Add item"
            icon="add"
            onClick={onAddItem}
            className="rl-list-toolbar__add"
          />
        </div>

        {isTodo && (
          <div className="rl-sort-bar" aria-label="Sorting controls">
            <div className="rl-sort-field">
              <span id="sort-created-label" className="rl-sort-field__label">
                Date Created
              </span>
              <SelectDropdown
                size="sm"
                ariaLabelledBy="sort-created-label"
                options={CREATED_SORT_OPTIONS}
                value={createdSort}
                onChange={setCreatedSort}
              />
            </div>

            <div className="rl-sort-field">
              <span id="sort-due-label" className="rl-sort-field__label">
                Due Date
              </span>
              <SelectDropdown
                size="sm"
                ariaLabelledBy="sort-due-label"
                options={DUE_SORT_OPTIONS}
                value={dueSort}
                onChange={setDueSort}
              />
            </div>

            <div className="rl-sort-field">
              <span id="sort-priority-label" className="rl-sort-field__label">
                Priority
              </span>
              <SelectDropdown
                size="sm"
                ariaLabelledBy="sort-priority-label"
                options={PRIORITY_SORT_OPTIONS}
                value={prioritySort}
                onChange={setPrioritySort}
              />
            </div>

            <div className="rl-sort-bar__action">
              <Button
                variant="secondary"
                label="Sort"
                icon="swap_vert"
                iconSize={16}
                onClick={handleApplySort}
              />
            </div>
          </div>
        )}
      </div>

      <div className="rl-list-body">
        {filteredItems.length === 0 ? (
          <div className="rl-filter-empty">
            <p className="rl-filter-empty__text">
              No {filter === 'all' ? '' : `${filter} `}items in this list.
            </p>
            {filter !== 'all' && (
              <Button
                variant="secondary"
                label="Show all"
                onClick={() => setFilter('all')}
              />
            )}
          </div>
        ) : canDrag ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={filteredItems.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              {renderItemsList()}
            </SortableContext>
          </DndContext>
        ) : (
          renderItemsList()
        )}

        {!isTodo && (
          <QuickAddRow
            onSubmit={onQuickAdd}
            placeholder="Quick-add an item and press Enter…"
          />
        )}
      </div>
    </section>
  );
}